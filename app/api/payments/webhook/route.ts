import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { verifyHmac, adminRest } from "@/app/api/_lib/server";

export const runtime = "nodejs";

type RazorpayPayment = {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
};

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  // Razorpay signatures must be checked against the exact raw request body.
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyHmac(raw, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(raw) as {
      event?: string;
      payload?: { payment?: { entity?: RazorpayPayment } };
    };
    const eventType = event.event || "";
    const payment = event.payload?.payment?.entity;
    const eventId =
      request.headers.get("x-razorpay-event-id") ||
      createHash("sha256").update(raw).digest("hex");

    // Use payment-level events only. Razorpay's order.paid payload contains an
    // order entity (not payload.payment.entity); treating it as a payment can
    // acknowledge a paid order without ever validating a captured payment.
    // payment.captured is the authoritative event used to mark bookings paid.
    const supported = ["payment.captured", "payment.failed"];
    if (!supported.includes(eventType)) {
      return NextResponse.json({ received: true, ignored: true });
    }
    if (!payment?.order_id || !payment.id) {
      return NextResponse.json({ error: "Payment details missing." }, { status: 400 });
    }

    // A stored event is already fully processed. The unique DB key also makes
    // repeated deliveries safe; booking updates below are conditional/idempotent.
    const prior = await adminRest(
      `razorpay_webhook_events?event_id=eq.${encodeURIComponent(eventId)}&select=event_id`,
    );
    if (Array.isArray(prior) && prior.length > 0) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const matches = await adminRest(
      `bookings?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&select=id,total_amount,payment_status,razorpay_payment_id`,
    );
    const booking = matches?.[0];

    // Unknown orders are acknowledged to prevent endless retries, but logged
    // for operational review. No booking is modified.
    if (!booking) {
      console.warn("Razorpay webhook has no matching GreenRoots booking", {
        eventId,
        orderId: payment.order_id,
      });
    } else if (eventType === "payment.captured") {
      const expectedAmount = Math.round(Number(booking.total_amount) * 100);
      if (
        payment.currency !== "INR" ||
        Number(payment.amount) !== expectedAmount ||
        !Number.isSafeInteger(expectedAmount)
      ) {
        console.error("Razorpay payment amount mismatch", {
          bookingId: booking.id,
          paymentId: payment.id,
        });
        return NextResponse.json({ error: "Payment amount mismatch." }, { status: 400 });
      }

      if (
        booking.payment_status !== "paid" &&
        (!booking.razorpay_payment_id || booking.razorpay_payment_id === payment.id)
      ) {
        await adminRest(
          `bookings?id=eq.${encodeURIComponent(booking.id)}&payment_status=neq.paid`,
          {
            method: "PATCH",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({
              payment_status: "paid",
              razorpay_payment_id: payment.id,
              paid_at: new Date().toISOString(),
            }),
          },
        );
      } else if (
        booking.razorpay_payment_id &&
        booking.razorpay_payment_id !== payment.id
      ) {
        console.error("A different Razorpay payment is already linked to this booking", {
          bookingId: booking.id,
          existingPaymentId: booking.razorpay_payment_id,
          incomingPaymentId: payment.id,
        });
        return NextResponse.json({ error: "Payment is already linked to this booking." }, { status: 409 });
      }
    } else if (eventType === "payment.failed") {
      // A late failed attempt must never downgrade a captured payment.
      await adminRest(
        `bookings?id=eq.${encodeURIComponent(booking.id)}&payment_status=eq.processing`,
        {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ payment_status: "failed" }),
        },
      );
    }

    // Record only after the business operation succeeds. A retry after a
    // transient database failure can therefore process the event again.
    await adminRest("razorpay_webhook_events", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({
        event_id: eventId,
        event_type: eventType,
        razorpay_order_id: payment.order_id,
        razorpay_payment_id: payment.id,
      }),
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("GreenRoots Razorpay webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
