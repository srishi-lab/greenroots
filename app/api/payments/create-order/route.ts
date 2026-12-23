import { NextResponse } from "next/server";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const { bookingId } = await request.json();

    if (typeof bookingId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookingId)) {
      return NextResponse.json(
        { error: "A valid booking ID is required." },
        { status: 400 },
      );
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,total_amount,payment_status,razorpay_order_id`,
    );

    const booking = rows?.[0];

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    if (booking.payment_status === "paid") {
      return NextResponse.json(
        { error: "This booking is already paid." },
        { status: 409 },
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Online payments are not configured." },
        { status: 503 },
      );
    }

    const amount = Math.round(Number(booking.total_amount) * 100);

    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json(
        { error: "Invalid booking amount." },
        { status: 400 },
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    // Reuse an existing usable order instead of creating duplicates.
    if (booking.razorpay_order_id) {
      const existingResponse = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(booking.razorpay_order_id)}`,
        {
          headers: { Authorization: `Basic ${auth}` },
          cache: "no-store",
        },
      );

      if (existingResponse.ok) {
        const existing = await existingResponse.json();

        if (Number(existing.amount) !== amount || existing.currency !== "INR") {
          return NextResponse.json(
            { error: "Existing payment order does not match this booking." },
            { status: 409 },
          );
        }

        if (existing.status === "paid") {
          return NextResponse.json(
            {
              error:
                "Razorpay reports this order as paid. Payment confirmation is pending; refresh your dashboard.",
            },
            { status: 409 },
          );
        }

        if (existing.status === "created" || existing.status === "attempted") {
          await adminRest(
            `bookings?id=eq.${encodeURIComponent(booking.id)}&user_id=eq.${encodeURIComponent(user.id)}&payment_status=neq.paid`,
            {
              method: "PATCH",
              headers: { Prefer: "return=minimal" },
              body: JSON.stringify({ payment_status: "processing" }),
            },
          );

          return NextResponse.json({
            orderId: existing.id,
            amount: existing.amount,
            currency: existing.currency,
            keyId,
          });
        }
      } else if (existingResponse.status !== 404) {
        throw new Error("Could not verify the existing Razorpay order.");
      }
    }

    // Create a new order only when there is no reusable existing order.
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
        notes: {
          booking_id: booking.id,
          user_id: user.id,
        },
      }),
      cache: "no-store",
    });

    const order = await orderResponse.json();

    if (!orderResponse.ok || !order.id) {
      throw new Error(
        order.error?.description || "Payment order could not be created.",
      );
    }

    await adminRest(
      `bookings?id=eq.${encodeURIComponent(booking.id)}&user_id=eq.${encodeURIComponent(user.id)}&payment_status=neq.paid`,
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          razorpay_order_id: order.id,
          payment_status: "processing",
        }),
      },
    );

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error("GreenRoots create-order error:", error);

    const message =
      error instanceof Error ? error.message : "Could not start payment.";

    return NextResponse.json(
      { error: message },
      { status: /session|sign in/i.test(message) ? 401 : 500 },
    );
  }
}
