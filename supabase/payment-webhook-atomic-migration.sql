-- Atomic Razorpay webhook processing.
-- Run AFTER payment-hardening-migration.sql in Supabase SQL Editor.
-- This function makes event deduplication + booking state transition one transaction.

CREATE OR REPLACE FUNCTION public.process_razorpay_payment_webhook(
  p_event_id text,
  p_event_type text,
  p_order_id text,
  p_payment_id text,
  p_amount bigint,
  p_currency text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_expected_amount bigint;
BEGIN
  IF p_event_id IS NULL OR length(btrim(p_event_id)) = 0 OR length(p_event_id) > 255 THEN
    RAISE EXCEPTION 'Invalid webhook event ID';
  END IF;

  IF p_event_type NOT IN ('payment.captured', 'payment.failed') THEN
    RAISE EXCEPTION 'Unsupported payment event';
  END IF;

  IF p_order_id !~ '^order_[A-Za-z0-9]+$'
     OR p_payment_id !~ '^pay_[A-Za-z0-9]+$'
     OR p_amount IS NULL OR p_amount < 0 THEN
    RAISE EXCEPTION 'Invalid Razorpay payment details';
  END IF;

  -- Lock the booking first. Concurrent deliveries for the same order serialize
  -- here, so a duplicate event cannot race the event-ledger insert.
  SELECT *
    INTO v_booking
    FROM public.bookings
   WHERE razorpay_order_id = p_order_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No booking found for Razorpay order';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.razorpay_webhook_events
     WHERE event_id = p_event_id
  ) THEN
    RETURN jsonb_build_object('duplicate', true);
  END IF;

  IF p_event_type = 'payment.captured' THEN
    v_expected_amount := round(v_booking.total_amount * 100)::bigint;

    IF p_currency IS DISTINCT FROM 'INR'
       OR v_booking.total_amount IS NULL
       OR v_expected_amount <> p_amount THEN
      RAISE EXCEPTION 'Razorpay payment amount or currency mismatch';
    END IF;

    IF v_booking.payment_status = 'paid' THEN
      IF v_booking.razorpay_payment_id IS DISTINCT FROM p_payment_id THEN
        RAISE EXCEPTION 'A different payment is already linked to this booking';
      END IF;
    ELSIF v_booking.payment_status = 'refunded' THEN
      RAISE EXCEPTION 'Booking is already marked refunded';
    ELSE
      UPDATE public.bookings
         SET payment_status = 'paid',
             razorpay_payment_id = p_payment_id,
             paid_at = now()
       WHERE id = v_booking.id;
    END IF;
  ELSE
    -- A late failure event must never downgrade a paid/refunded booking.
    UPDATE public.bookings
       SET payment_status = 'failed'
     WHERE id = v_booking.id
       AND payment_status = 'processing';
  END IF;

  INSERT INTO public.razorpay_webhook_events (
    event_id, event_type, razorpay_order_id, razorpay_payment_id
  ) VALUES (
    p_event_id, p_event_type, p_order_id, p_payment_id
  );

  RETURN jsonb_build_object('duplicate', false);
END;
$$;

REVOKE ALL ON FUNCTION public.process_razorpay_payment_webhook(text, text, text, text, bigint, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_razorpay_payment_webhook(text, text, text, text, bigint, text)
  TO service_role;

NOTIFY pgrst, 'reload schema';
