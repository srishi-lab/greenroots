"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import { getFreshSession } from "@/lib/supabase/client";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (
        event: "payment.failed",
        handler: (response: { error?: { description?: string } }) => void,
      ) => void;
    };
  }
}

function CheckoutContent() {
  const params = useSearchParams();
  const bookingId = params.get("id") || "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  async function pay() {
    if (!bookingId || busy) return;
    setBusy(true);
    setError("");
    try {
      const session = await getFreshSession();
      if (!session?.access_token)
        throw new Error("Please sign in to continue.");
      const response = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ bookingId }),
      });
      const order = await response.json();
      if (!response.ok)
        throw new Error(order.error || "Could not start payment.");
      if (!window.Razorpay)
        throw new Error("Payment checkout is still loading. Please try again.");
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "GreenRoots",
        description: "Tree planting booking",
        order_id: order.orderId,
        handler: async (result: Record<string, string>) => {
          try {
            const latest = await getFreshSession();
            const verify = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${latest?.access_token || ""}`,
              },
              body: JSON.stringify({
                bookingId,
                razorpay_order_id: result.razorpay_order_id,
                razorpay_payment_id: result.razorpay_payment_id,
                razorpay_signature: result.razorpay_signature,
              }),
            });
            const verified = await verify.json();
            if (!verify.ok || !verified.verified)
              throw new Error(verified.error || "Payment verification failed.");
            window.location.href = `/booking-success?id=${encodeURIComponent(bookingId)}&paid=1`;
          } catch (e) {
            setError(
              e instanceof Error ? e.message : "Payment verification failed.",
            );
            setBusy(false);
          }
        },
        modal: {
          ondismiss: async () => {
            // Checkout dismissal is not proof of payment failure. Ask the
            // server to inspect Razorpay's order attempts before changing status.
            try {
              const latest = await getFreshSession();
              if (latest?.access_token) {
                await fetch("/api/payments/cancel", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${latest.access_token}`,
                  },
                  body: JSON.stringify({ bookingId, orderId: order.orderId }),
                });
              }
            } catch {
              // Keep the last known status; the webhook/dashboard remains authoritative.
            } finally {
              setBusy(false);
            }
          },
        },
        theme: { color: "#047857" },
      });
      checkout.on("payment.failed", (response) => {
        setError(
          response.error?.description || "Payment failed. Please try again.",
        );
        setBusy(false);
      });
      checkout.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start payment.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-emerald-50 to-white px-5 py-12">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setReady(true)}
        onError={() => {
          setReady(false);
          setError(
            "Payment checkout could not load. Please refresh and try again.",
          );
        }}
      />
      <section className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 shadow-xl sm:p-10">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-emerald-700"
        >
          ← Dashboard
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-emerald-700">
          Secure checkout
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Complete your planting payment
        </h1>
        <p className="mt-3 text-slate-600">
          Your booking is already saved. Payment will be marked complete only
          after server-side signature verification or a verified Razorpay
          webhook.
        </p>
        <p className="mt-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          Booking reference:{" "}
          {bookingId
            ? `GR-${bookingId.slice(0, 8).toUpperCase()}`
            : "Missing booking ID"}
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <button
          disabled={!bookingId || busy || !ready}
          onClick={pay}
          className="mt-6 w-full rounded-full bg-emerald-700 px-6 py-4 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {busy
            ? "Opening secure checkout…"
            : ready
              ? "Pay securely with Razorpay"
              : "Loading payment…"}
        </button>
        <p className="mt-4 text-xs text-slate-500">
          If online payments are not configured, your booking remains saved with
          an unpaid status. Do not make a bank transfer based on this page.
        </p>
      </section>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-emerald-50">
          Loading checkout…
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
