import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

type RazorpayPayment = {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
};

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body: unknown = await request.json();
    const data = typeof body === "object" && body !== null ? body as Record<string, unknown> : {};
    const bookingId = data.bookingId;
    const orderId = data.razorpay_order_id;
    const paymentId = data.razorpay_payment_id;
    const signature = data.razorpay_signature;

    if (
      typeof bookingId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookingId) ||
      typeof orderId !== "string" || !/^order_[A-Za-z0-9]+$/.test(orderId) ||
      typeof paymentId !== "string" || !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
      typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)
    ) {
      return NextResponse.json({ error: "Payment verification details are incomplete or invalid." }, { status: 400 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) {
      return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,total_amount,payment_status,razorpay_order_id,razorpay_payment_id`,
    );
    const booking = rows?.[0];
    if (!booking || booking.razorpay_order_id !== orderId) {
      return NextResponse.json({ error: "Payment order does not match this booking." }, { status: 400 });
    }

    if (booking.payment_status === "paid") {
      if (booking.razorpay_payment_id === paymentId) {
        return NextResponse.json({ verified: true, alreadyPaid: true });
      }
      return NextResponse.json({ error: "A different payment is already recorded for this booking." }, { status: 409 });
    }
    if (booking.payment_status === "refunded") {
      return NextResponse.json({ error: "This booking has already been refunded." }, { status: 409 });
    }

    const expectedSignature = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const supplied = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");
    if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) {
      return NextResponse.json({ error: "Payment signature is invalid." }, { status: 400 });
    }

    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");
    const paymentResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" },
    );
    const payment = (await paymentResponse.json()) as RazorpayPayment;
    const expectedAmount = Math.round(Number(booking.total_amount) * 100);

    if (
      !paymentResponse.ok ||
      payment.id !== paymentId ||
      payment.order_id !== orderId ||
      payment.status !== "captured" ||
      payment.currency !== "INR" ||
      !Number.isSafeInteger(payment.amount) ||
      !Number.isSafeInteger(expectedAmount) ||
      payment.amount !== expectedAmount
    ) {
      return NextResponse.json(
        { error: "Payment amount, currency or captured status could not be verified." },
        { status: 409 },
      );
    }

    // The database function locks the booking and applies a guarded transition.
    // It also enforces payment-ID uniqueness across bookings.
    const result = await adminRest("rpc/confirm_razorpay_payment", {
      method: "POST",
      body: JSON.stringify({
        p_booking_id: booking.id,
        p_user_id: user.id,
        p_order_id: orderId,
        p_payment_id: paymentId,
        p_amount: payment.amount,
        p_currency: payment.currency,
        p_signature: signature,
      }),
    });

    if (result?.ok !== true) {
      return NextResponse.json(
        { error: "Payment was verified with Razorpay but booking confirmation is pending. Refresh shortly." },
        { status: 409 },
      );
    }
    return NextResponse.json({ verified: true, alreadyPaid: result.already_paid === true });
  } catch (error) {
    console.error("GreenRoots payment verification error:", error);
    const message = error instanceof Error ? error.message : "Payment verification failed.";
    return NextResponse.json(
      { error: message },
      { status: /session|sign in/i.test(message) ? 401 : 500 },
    );
  }
}
