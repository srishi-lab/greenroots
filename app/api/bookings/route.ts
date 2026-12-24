import { NextResponse } from "next/server";
import { trees } from "@/data/trees";
import { adminRest, requireUser } from "@/app/api/_lib/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const url = new URL(request.url);
    const bookingId = url.searchParams.get("id");

    if (!bookingId || !/^[0-9a-f-]{36}$/i.test(bookingId)) {
      return NextResponse.json(
        { error: "A valid booking ID is required." },
        { status: 400 },
      );
    }

    const rows = await adminRest(
      `bookings?id=eq.${encodeURIComponent(bookingId)}&user_id=eq.${encodeURIComponent(user.id)}&select=id,tree_name,quantity,total_amount,status,payment_status,scheduled_date,scheduled_time`,
    );

    const booking = rows?.[0];

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not retrieve booking.";

    return NextResponse.json(
      { error: message },
      { status: /session|sign in/i.test(message) ? 401 : 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    // Authenticate the customer
    const user = await requireUser(request);

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid booking information." },
        { status: 400 },
      );
    }

    // Validate tree selection
    const tree = trees.find((item) => item.name === body.tree_name);

    if (!tree) {
      return NextResponse.json(
        { error: "Choose a valid tree from the catalogue." },
        { status: 400 },
      );
    }

    // Validate quantity
    const quantity = Number(body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return NextResponse.json(
        { error: "Quantity must be between 1 and 20." },
        { status: 400 },
      );
    }

    // Validate required fields
    const required = [
      "customer_name",
      "phone",
      "city",
      "pincode",
      "scheduled_date",
      "scheduled_time",
    ];

    if (
      required.some((key) => typeof body[key] !== "string" || !body[key].trim())
    ) {
      return NextResponse.json(
        {
          error: "Complete the required contact, address and schedule fields.",
        },
        { status: 400 },
      );
    }

    // Validate phone number
    const phone = body.phone.trim();

    if (!/^[0-9+() -]{7,20}$/.test(phone)) {
      return NextResponse.json(
        { error: "Enter a valid phone number." },
        { status: 400 },
      );
    }

    // Validate Indian PIN code
    const pincode = body.pincode.trim();

    if (!/^[0-9]{6}$/.test(pincode)) {
      return NextResponse.json(
        { error: "Enter a valid 6-digit PIN code." },
        { status: 400 },
      );
    }

    // Validate planting date using India local date
    const dateString = body.scheduled_date.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return NextResponse.json(
        { error: "Choose a valid planting date." },
        { status: 400 },
      );
    }

    // Validate that the date actually exists
    const [year, month, day] = dateString.split("-").map(Number);
    const scheduledUTC = new Date(Date.UTC(year, month - 1, day));

    if (
      scheduledUTC.getUTCFullYear() !== year ||
      scheduledUTC.getUTCMonth() !== month - 1 ||
      scheduledUTC.getUTCDate() !== day
    ) {
      return NextResponse.json(
        { error: "Choose a valid planting date." },
        { status: 400 },
      );
    }

    const todayIndia = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (dateString < todayIndia) {
      return NextResponse.json(
        { error: "Choose a valid future planting date." },
        { status: 400 },
      );
    }

    // Validate uploaded photo ownership
    if (
      body.photo_path != null &&
      (typeof body.photo_path !== "string" ||
        !body.photo_path.startsWith(`${user.id}/`) ||
        body.photo_path.includes(".."))
    ) {
      return NextResponse.json(
        {
          error: "The uploaded garden photo does not belong to your account.",
        },
        { status: 400 },
      );
    }

    // Reject oversized user-controlled fields before storing or emailing them.
    const boundedFields: Array<[string, number]> = [
      ["customer_name", 120],
      ["house", 180],
      ["street", 180],
      ["city", 100],
      ["state", 100],
      ["scheduled_time", 80],
      ["notes", 1000],
      ["email", 254],
    ];
    for (const [field, maxLength] of boundedFields) {
      const value = body[field];
      if (
        value != null &&
        (typeof value !== "string" || value.length > maxLength)
      ) {
        return NextResponse.json(
          { error: `${field.replaceAll("_", " ")} is too long or invalid.` },
          { status: 400 },
        );
      }
    }
    // Normalize and validate customer email.
    const submittedEmail =
      typeof body.email === "string" ? body.email.trim() : "";

    if (
      submittedEmail.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submittedEmail)
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 },
      );
    }

    const email = submittedEmail || user.email || null;

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Your account email address is invalid." },
        { status: 400 },
      );
    }

    // Prepare booking record
    const booking = {
      user_id: user.id,
      tree_name: tree.name,
      quantity,
      total_amount: tree.price * quantity,
      status: "pending_confirmation",
      payment_status: "unpaid",

      customer_name: body.customer_name.trim().slice(0, 120),
      phone,
      address_line: [
        typeof body.house === "string" ? body.house.trim() : "",
        typeof body.street === "string" ? body.street.trim() : "",
        body.city.trim(),
        typeof body.state === "string" ? body.state.trim() : "",
        pincode,
      ]
        .filter(Boolean)
        .join(", "),

      email,

      house:
        typeof body.house === "string" ? body.house.trim().slice(0, 180) : "",

      street:
        typeof body.street === "string" ? body.street.trim().slice(0, 180) : "",

      city: body.city.trim().slice(0, 100),

      state:
        typeof body.state === "string" ? body.state.trim().slice(0, 100) : "",

      pincode,
      scheduled_date: dateString,
      scheduled_time: body.scheduled_time.trim().slice(0, 80),

      notes:
        typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "",

      photo_path: typeof body.photo_path === "string" ? body.photo_path : null,
    };

    // Save booking to Supabase
    const rows = await adminRest(
      "bookings?select=id,tree_name,quantity,total_amount,status,payment_status,created_at",
      {
        method: "POST",
        headers: {
          Prefer: "return=representation",
        },
        body: JSON.stringify(booking),
      },
    );

    if (!Array.isArray(rows) || !rows[0]?.id) {
      throw new Error("The booking could not be saved.");
    }

    // Send confirmation email when Resend is configured
    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const recipient = booking.email || user.email;

    if (resendKey && from && recipient) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [recipient],
            subject: `GreenRoots booking received — GR-${String(rows[0].id)
              .slice(0, 8)
              .toUpperCase()}`,
            html: `
              <p>Hello ${booking.customer_name
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;")},</p>
              <p>We have received your request to plant ${quantity} ${tree.name} tree(s).</p>
              <p>Booking reference:
                <strong>GR-${String(rows[0].id)
                  .slice(0, 8)
                  .toUpperCase()}</strong>
              </p>
              <p>Amount: ₹${booking.total_amount}</p>
              <p>Payment status: unpaid.</p>
              <p>Our team will contact you to confirm the planting.</p>
              <p>— GreenRoots</p>
            `,
          }),
        });
      } catch (emailError) {
        console.error("GreenRoots booking email could not be sent", emailError);
      }
    }

    return NextResponse.json({ booking: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("GreenRoots booking API error:", error);

    const message =
      error instanceof Error ? error.message : "Booking could not be created.";

    const status = /sign in|session|account/i.test(message)
      ? 401
      : /configuration/i.test(message)
        ? 503
        : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
