import { NextResponse } from "next/server";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

const allowed = [
  "pending_confirmation",
  "confirmed",
  "planting_scheduled",
  "planted",
  "completed",
  "cancelled",
] as const;

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;

    if (
      typeof id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
    ) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "A valid JSON request is required." }, { status: 400 });
    }

    const status =
      body && typeof body === "object" && "status" in body
        ? (body as { status?: unknown }).status
        : undefined;

    if (typeof status !== "string" || !allowed.includes(status as (typeof allowed)[number])) {
      return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
    }

    // The admin allow-list is checked on the server for every status mutation.
    const admins = await adminRest(
      `admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`,
    );
    if (!Array.isArray(admins) || admins.length === 0) {
      return NextResponse.json(
        { error: "Administrator access is required." },
        { status: 403 },
      );
    }

    const existingRows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(id)}&select=id,status,payment_status,customer_name,email,tree_name`,
    );
    const existing = existingRows?.[0];
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (status === "cancelled" && existing.payment_status === "paid") {
      return NextResponse.json(
        {
          error:
            "This booking has a captured payment. Complete a refund through Razorpay before cancelling it; the current admin workflow does not issue refunds.",
        },
        { status: 409 },
      );
    }

    // Recheck payment_status in the update filter to avoid a race with a
    // concurrently arriving payment.captured webhook.
    const paymentFilter = status === "cancelled" ? "&payment_status=neq.paid" : "";
    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(id)}${paymentFilter}&select=id,status,payment_status,customer_name,email,tree_name`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ status }),
      },
    );

    if (!Array.isArray(rows) || !rows[0]) {
      return NextResponse.json(
        { error: "Booking could not be updated. Check its payment status and try again." },
        { status: 409 },
      );
    }

    const booking = rows[0];
    if (
      booking.email &&
      process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL
    ) {
      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL,
            to: [booking.email],
            subject: `GreenRoots planting update: ${status.replaceAll("_", " ")}`,
            html: `<p>Hello ${escapeHtml(booking.customer_name)},</p><p>Your ${escapeHtml(booking.tree_name)} booking status is now <strong>${escapeHtml(status.replaceAll("_", " "))}</strong>.</p><p>— GreenRoots</p>`,
          }),
        });
        if (!emailResponse.ok) {
          console.error("GreenRoots status email provider rejected the request", {
            status: emailResponse.status,
            bookingId: booking.id,
          });
        }
      } catch (emailError) {
        // Booking status remains saved even if the optional email provider is down.
        console.error("GreenRoots status email failed", emailError);
      }
    }

    return NextResponse.json({ booking });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Status update failed.";
    const status = /session|sign in/i.test(message)
      ? 401
      : /configuration/i.test(message)
        ? 503
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
