import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

type RazorpayOrder = {
  id?: string;
  amount?: number;
  currency?: string;
  status?: string;
  error?: { description?: string };
};

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body: unknown = await request.json();
    const bookingId =
      typeof body === "object" && body !== null && "bookingId" in body
        ? body.bookingId
        : null;

    if (typeof bookingId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookingId)) {
      return NextResponse.json({ error: "A valid booking ID is required." }, { status: 400 });
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,total_amount,payment_status,razorpay_order_id`,
    );
    const booking = rows?.[0];

    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (booking.payment_status === "paid") {
      return NextResponse.json({ error: "This booking is already paid." }, { status: 409 });
    }
    if (booking.payment_status === "refunded") {
      return NextResponse.json({ error: "This booking has been refunded and cannot accept another payment." }, { status: 409 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Online payments are not configured." }, { status: 503 });
    }

    const amount = Math.round(Number(booking.total_amount) * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json({ error: "Invalid booking amount." }, { status: 400 });
    }
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    // Reuse an existing order if Razorpay still considers it payable.
    if (booking.razorpay_order_id) {
      const existingResponse = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(booking.razorpay_order_id)}`,
        { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" },
      );
      if (existingResponse.ok) {
        const existing = (await existingResponse.json()) as RazorpayOrder;
        if (Number(existing.amount) !== amount || existing.currency !== "INR") {
          return NextResponse.json({ error: "Existing payment order does not match this booking." }, { status: 409 });
        }
        if (existing.status === "paid") {
          return NextResponse.json({ error: "Razorpay reports this order as paid. Payment confirmation is pending; refresh your dashboard." }, { status: 409 });
        }
        if ((existing.status === "created" || existing.status === "attempted") && existing.id) {
          return NextResponse.json({ orderId: existing.id, amount: existing.amount, currency: existing.currency, keyId });
        }
      } else if (existingResponse.status !== 404) {
        throw new Error("Could not verify the existing Razorpay order.");
      }
    }

    // A short DB lease ensures only one request can create an external order
    // for a booking at a time. The lease is deliberately retained on ambiguous
    // network failures; it expires automatically so a later retry can recover.
    const lockToken = randomUUID();
    const claimed = await adminRest("rpc/claim_razorpay_order_creation", {
      method: "POST",
      body: JSON.stringify({
        p_booking_id: booking.id,
        p_user_id: user.id,
        p_lock_token: lockToken,
        p_lease_seconds: 120,
      }),
    });
    if (claimed !== true) {
      return NextResponse.json(
        { error: "Another payment attempt is being prepared. Please wait briefly and retry." },
        { status: 409, headers: { "Retry-After": "10" } },
      );
    }

    const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: `gr_${booking.id.replace(/-/g, "").slice(0, 20)}`,
        notes: { booking_id: booking.id, user_id: user.id },
      }),
      cache: "no-store",
    });
    const order = (await orderResponse.json()) as RazorpayOrder;
    if (!orderResponse.ok) {
      // Only a clear client-side rejection is treated as definitely not created.
      // 5xx responses are ambiguous, so retain the lease until expiry.
      if (orderResponse.status >= 400 && orderResponse.status < 500) {
        await adminRest("rpc/release_razorpay_order_creation", {
          method: "POST",
          body: JSON.stringify({ p_booking_id: booking.id, p_lock_token: lockToken }),
        });
      }
      throw new Error(order.error?.description || "Payment order could not be created.");
    }
    if (!order.id) {
      // A successful but malformed response is ambiguous; retain the lease.
      throw new Error("Razorpay returned an incomplete order response. Wait two minutes before retrying.");
    }

    const linked = await adminRest("rpc/link_razorpay_order", {
      method: "POST",
      body: JSON.stringify({
        p_booking_id: booking.id,
        p_user_id: user.id,
        p_lock_token: lockToken,
        p_order_id: order.id,
      }),
    });
    if (linked !== true) {
      // Do not expose an order that was not durably linked. Keep lease until
      // expiry to avoid immediately creating a second order after an uncertain write.
      return NextResponse.json(
        { error: "The payment order was created but is still being linked. Wait two minutes, then refresh or contact support if it remains pending." },
        { status: 503, headers: { "Retry-After": "120" } },
      );
    }

    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId });
  } catch (error) {
    console.error("GreenRoots create-order error:", error);
    const message = error instanceof Error ? error.message : "Could not start payment.";
    return NextResponse.json(
      { error: message },
      { status: /session|sign in/i.test(message) ? 401 : 500 },
    );
  }
}
