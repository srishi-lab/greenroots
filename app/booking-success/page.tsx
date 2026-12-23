"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getFreshSession } from "@/lib/supabase/client";

type BookingDetails = {
  id: string;
  tree_name: string;
  quantity: number;
  total_amount: number;
  status: string;
  payment_status: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
};

function BookingSuccessContent() {
  const params = useSearchParams();
  const rawId = params.get("id") || "";

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBooking() {
      try {
        if (!rawId) throw new Error("Booking ID is missing.");

        const session = await getFreshSession();

        if (!session?.access_token) {
          throw new Error("Please sign in to view your booking.");
        }

        const response = await fetch(
          `/api/bookings?id=${encodeURIComponent(rawId)}`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.booking) {
          throw new Error(data.error || "Could not load booking.");
        }

        if (active) setBooking(data.booking);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load booking.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBooking();

    return () => {
      active = false;
    };
  }, [rawId]);

  const bookingReference = booking
    ? `GR-${booking.id.slice(0, 8).toUpperCase()}`
    : "";

  const paymentStatus = booking?.payment_status || "unpaid";
  const paid = paymentStatus === "paid";

  const statusLabel = (value: string) => value.replaceAll("_", " ");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-green-50 to-white px-6 py-12">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 text-center shadow-2xl sm:p-10">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-5xl">
          {loading ? "🌱" : error ? "⚠️" : paid ? "✅" : "🌳"}
        </div>

        <h1 className="mt-8 text-3xl font-bold text-green-700 sm:text-4xl">
          {loading
            ? "Loading your booking..."
            : error
              ? "Booking details unavailable"
              : "Booking Received!"}
        </h1>

        <p className="mt-4 text-gray-600">Thank you for choosing GreenRoots.</p>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        {booking && (
          <>
            <div className="mt-8 rounded-2xl bg-green-50 p-6">
              <h2 className="font-semibold">Booking ID</h2>
              <p className="mt-2 text-2xl font-bold text-green-700">
                {bookingReference}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 text-left">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Tree
                </p>
                <p className="mt-1 font-semibold">{booking.tree_name}</p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Quantity
                </p>
                <p className="mt-1 font-semibold">{booking.quantity}</p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Total
                </p>
                <p className="mt-1 font-semibold">₹{booking.total_amount}</p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Payment
                </p>
                <p
                  className={`mt-1 font-semibold ${
                    paid ? "text-green-700" : "text-amber-700"
                  }`}
                >
                  {statusLabel(paymentStatus)}
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3 text-left text-sm text-gray-700">
              <p>🌳 Booking status: {statusLabel(booking.status)}</p>

              <p>📅 Planting date: {booking.scheduled_date || "Pending"}</p>

              <p>🕒 Preferred time: {booking.scheduled_time || "Pending"}</p>

              <p>📞 Our team will contact you with planting updates.</p>
            </div>

            {paymentStatus === "processing" && (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                Your payment is being processed. Please check your dashboard
                before attempting another payment.
              </p>
            )}

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/"
                className="rounded-full bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700"
              >
                Back to Home
              </Link>

              {(paymentStatus === "unpaid" || paymentStatus === "failed") && (
                <Link
                  href={`/checkout?id=${encodeURIComponent(booking.id)}`}
                  className="rounded-full bg-emerald-700 px-8 py-4 font-semibold text-white hover:bg-emerald-800"
                >
                  {paymentStatus === "failed"
                    ? "Retry Payment"
                    : "Continue to Payment"}
                </Link>
              )}

              <Link
                href="/dashboard"
                className="rounded-full border px-8 py-4 font-semibold hover:bg-gray-100"
              >
                Go to Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function BookingSuccess() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-green-50">
          Loading booking...
        </main>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  );
}
