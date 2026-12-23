import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await request.json();

    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    if (
      typeof bookingId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(bookingId) ||
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        { error: "Payment verification details are incomplete." },
        { status: 400 },
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !secret) {
      return NextResponse.json(
        { error: "Payment verification is not configured." },
        { status: 503 },
      );
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,total_amount,payment_status,razorpay_order_id`,
    );

    const booking = rows?.[0];

    if (!booking || booking.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Payment order does not match this booking." },
        { status: 400 },
      );
    }

    if (booking.payment_status === "paid") {
      return NextResponse.json({ verified: true, alreadyPaid: true });
    }

    const expected = createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(razorpay_signature);

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json(
        { error: "Payment signature is invalid." },
        { status: 400 },
      );
    }

    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");

    const paymentResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
      {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store",
      },
    );

    const payment = await paymentResponse.json();

    const expectedAmount = Math.round(Number(booking.total_amount) * 100);

    if (
      !paymentResponse.ok ||
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.currency !== "INR" ||
      !Number.isSafeInteger(expectedAmount) ||
      Number(payment.amount) !== expectedAmount
    ) {
      return NextResponse.json(
        {
          error:
            "Payment amount, currency or captured status could not be verified.",
        },
        { status: 409 },
      );
    }

    await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&payment_status=neq.paid`,
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          payment_status: "paid",
          razorpay_payment_id,
          payment_signature: razorpay_signature,
          paid_at: new Date().toISOString(),
        }),
      },
    );

    return NextResponse.json({ verified: true });
  } catch (error) {
    console.error("GreenRoots payment verification error:", error);

    const message =
      error instanceof Error ? error.message : "Payment verification failed.";

    return NextResponse.json(
      { error: message },
      { status: /session|sign in/i.test(message) ? 401 : 500 },
    );
  }
}
