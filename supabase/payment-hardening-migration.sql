-- GreenRoots payment hardening migration
-- Run once in Supabase SQL Editor after phase-9-to-12-migration.sql.
-- Take a database backup before applying in a production project.

-- A Razorpay payment ID must never be attached to more than one booking.
CREATE UNIQUE INDEX IF NOT EXISTS bookings_razorpay_payment_id_unique
  ON public.bookings (razorpay_payment_id)
  WHERE razorpay_payment_id IS NOT NULL;

-- Durable idempotency ledger for Razorpay webhook deliveries.
CREATE TABLE IF NOT EXISTS public.razorpay_webhook_events (
  event_id text PRIMARY KEY,
  event_type text NOT NULL,
  razorpay_order_id text,
  razorpay_payment_id text,
  received_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.razorpay_webhook_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.razorpay_webhook_events FROM anon, authenticated;
GRANT ALL ON public.razorpay_webhook_events TO service_role;

CREATE INDEX IF NOT EXISTS razorpay_webhook_events_received_at_idx
  ON public.razorpay_webhook_events (received_at DESC);

NOTIFY pgrst, 'reload schema';
