import { NextResponse } from "next/server";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await request.json().catch(() => null);
    const bookingId = body?.bookingId;
    const orderId = body?.orderId;

    if (
      typeof bookingId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(bookingId) ||
      typeof orderId !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(orderId)
    ) {
      return NextResponse.json({ error: "Invalid payment cancellation details." }, { status: 400 });
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,payment_status,razorpay_order_id`,
    );
    const booking = rows?.[0];
    if (!booking || booking.razorpay_order_id !== orderId) {
      return NextResponse.json({ error: "Payment order does not match this booking." }, { status: 404 });
    }
    if (booking.payment_status === "paid") {
      return NextResponse.json({ payment_status: "paid" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch(
      `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`,
      { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error("Could not confirm the final payment state. Refresh your dashboard shortly.");
    }

    const payments = Array.isArray(data.items) ? data.items : [];
    if (payments.some((payment: { status?: string }) => payment.status === "captured")) {
      return NextResponse.json({ payment_status: "processing" });
    }

    const hasPending = payments.some((payment: { status?: string }) =>
      ["created", "authorized", "pending"].includes(payment.status || ""),
    );
    const hasFailed = payments.some((payment: { status?: string }) => payment.status === "failed");

    // A dismissed checkout with no pending/captured attempt can safely return
    // to unpaid; failed attempts remain failed and can be retried.
    const nextStatus = hasPending ? "processing" : hasFailed ? "failed" : "unpaid";
    if (booking.payment_status !== "paid") {
      await adminRest(
        `bookings?id=eq.${encodeURIComponent(booking.id)}&user_id=eq.${encodeURIComponent(user.id)}&payment_status=neq.paid`,
        {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ payment_status: nextStatus }),
        },
      );
    }

    return NextResponse.json({ payment_status: nextStatus });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update payment status.";
    return NextResponse.json(
      { error: message },
      { status: /sign in|session/i.test(message) ? 401 : 500 },
    );
  }
}
