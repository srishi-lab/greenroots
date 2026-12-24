-- GreenRoots payment hardening follow-up.
-- Run AFTER phase-9-to-12-migration.sql, payment-hardening-migration.sql,
-- and payment-webhook-atomic-migration.sql (if already deployed).
-- Back up the database before applying to a production project.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_order_lock_token uuid,
  ADD COLUMN IF NOT EXISTS payment_order_lock_expires_at timestamptz;

-- Only one server request may reserve external order creation for a booking.
CREATE OR REPLACE FUNCTION public.claim_razorpay_order_creation(
  p_booking_id uuid,
  p_user_id uuid,
  p_lock_token uuid,
  p_lease_seconds integer DEFAULT 120
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_booking_id IS NULL OR p_user_id IS NULL OR p_lock_token IS NULL
     OR p_lease_seconds IS NULL OR p_lease_seconds < 30 OR p_lease_seconds > 300 THEN
    RAISE EXCEPTION 'Invalid order-creation lease request';
  END IF;

  UPDATE public.bookings
     SET payment_order_lock_token = p_lock_token,
         payment_order_lock_expires_at = pg_catalog.now()
           + pg_catalog.make_interval(secs => p_lease_seconds)
   WHERE id = p_booking_id
     AND user_id = p_user_id
     AND payment_status IN ('unpaid', 'processing', 'failed')
     AND (
       payment_order_lock_token IS NULL
       OR payment_order_lock_expires_at IS NULL
       OR payment_order_lock_expires_at <= pg_catalog.now()
     );

  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.link_razorpay_order(
  p_booking_id uuid,
  p_user_id uuid,
  p_lock_token uuid,
  p_order_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_booking_id IS NULL OR p_user_id IS NULL OR p_lock_token IS NULL
     OR p_order_id IS NULL OR p_order_id !~ '^order_[A-Za-z0-9]+$' THEN
    RAISE EXCEPTION 'Invalid Razorpay order link request';
  END IF;

  UPDATE public.bookings
     SET razorpay_order_id = p_order_id,
         payment_status = 'processing',
         payment_order_lock_token = NULL,
         payment_order_lock_expires_at = NULL
   WHERE id = p_booking_id
     AND user_id = p_user_id
     AND payment_order_lock_token = p_lock_token
     AND payment_status IN ('unpaid', 'processing', 'failed');

  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_razorpay_order_creation(
  p_booking_id uuid,
  p_lock_token uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.bookings
     SET payment_order_lock_token = NULL,
         payment_order_lock_expires_at = NULL
   WHERE id = p_booking_id
     AND payment_order_lock_token = p_lock_token;
  RETURN FOUND;
END;
$$;

-- Shared atomic transition used by customer verification.
CREATE OR REPLACE FUNCTION public.confirm_razorpay_payment(
  p_booking_id uuid,
  p_user_id uuid,
  p_order_id text,
  p_payment_id text,
  p_amount bigint,
  p_currency text,
  p_signature text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_expected_amount bigint;
BEGIN
  IF p_booking_id IS NULL OR p_user_id IS NULL
     OR p_order_id IS NULL OR p_order_id !~ '^order_[A-Za-z0-9]+$'
     OR p_payment_id IS NULL OR p_payment_id !~ '^pay_[A-Za-z0-9]+$'
     OR p_amount IS NULL OR p_amount < 0
     OR p_currency IS DISTINCT FROM 'INR'
     OR p_signature IS NULL OR length(p_signature) <> 64 THEN
    RAISE EXCEPTION 'Invalid payment confirmation details';
  END IF;

  SELECT * INTO v_booking
    FROM public.bookings
   WHERE id = p_booking_id AND user_id = p_user_id
   FOR UPDATE;

  IF NOT FOUND OR v_booking.razorpay_order_id IS DISTINCT FROM p_order_id THEN
    RETURN pg_catalog.jsonb_build_object('ok', false, 'reason', 'booking_or_order_mismatch');
  END IF;

  IF v_booking.payment_status = 'paid' THEN
    RETURN pg_catalog.jsonb_build_object(
      'ok', v_booking.razorpay_payment_id = p_payment_id,
      'already_paid', v_booking.razorpay_payment_id = p_payment_id,
      'reason', CASE WHEN v_booking.razorpay_payment_id = p_payment_id
        THEN 'already_paid' ELSE 'different_payment_recorded' END
    );
  END IF;

  IF v_booking.payment_status = 'refunded' THEN
    RETURN pg_catalog.jsonb_build_object('ok', false, 'reason', 'booking_refunded');
  END IF;

  v_expected_amount := pg_catalog.round(v_booking.total_amount * 100)::bigint;
  IF v_booking.total_amount IS NULL OR v_expected_amount <> p_amount THEN
    RAISE EXCEPTION 'Razorpay payment amount mismatch';
  END IF;

  IF v_booking.payment_status NOT IN ('unpaid', 'processing', 'failed') THEN
    RETURN pg_catalog.jsonb_build_object('ok', false, 'reason', 'invalid_payment_state');
  END IF;

  BEGIN
    UPDATE public.bookings
       SET payment_status = 'paid',
           razorpay_payment_id = p_payment_id,
           payment_signature = p_signature,
           paid_at = pg_catalog.now(),
           payment_order_lock_token = NULL,
           payment_order_lock_expires_at = NULL
     WHERE id = v_booking.id;
  EXCEPTION WHEN unique_violation THEN
    RETURN pg_catalog.jsonb_build_object('ok', false, 'reason', 'payment_id_already_used');
  END;

  RETURN pg_catalog.jsonb_build_object('ok', true, 'already_paid', false);
END;
$$;

-- Harden and replace the atomic webhook function already deployed.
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
SET search_path = ''
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_expected_amount bigint;
BEGIN
  IF p_event_id IS NULL OR pg_catalog.length(pg_catalog.btrim(p_event_id)) = 0
     OR pg_catalog.length(p_event_id) > 255
     OR p_event_type IS NULL
     OR p_event_type NOT IN ('payment.captured', 'payment.failed')
     OR p_order_id IS NULL OR p_order_id !~ '^order_[A-Za-z0-9]+$'
     OR p_payment_id IS NULL OR p_payment_id !~ '^pay_[A-Za-z0-9]+$'
     OR p_amount IS NULL OR p_amount < 0 THEN
    RAISE EXCEPTION 'Invalid Razorpay webhook details';
  END IF;

  SELECT * INTO v_booking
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
    RETURN pg_catalog.jsonb_build_object('duplicate', true);
  END IF;

  IF p_event_type = 'payment.captured' THEN
    IF p_currency IS DISTINCT FROM 'INR' THEN
      RAISE EXCEPTION 'Razorpay payment currency mismatch';
    END IF;
    v_expected_amount := pg_catalog.round(v_booking.total_amount * 100)::bigint;
    IF v_booking.total_amount IS NULL OR v_expected_amount <> p_amount THEN
      RAISE EXCEPTION 'Razorpay payment amount mismatch';
    END IF;

    IF v_booking.payment_status = 'refunded' THEN
      RAISE EXCEPTION 'Booking is already marked refunded';
    ELSIF v_booking.payment_status = 'paid' THEN
      IF v_booking.razorpay_payment_id IS DISTINCT FROM p_payment_id THEN
        RAISE EXCEPTION 'A different payment is already linked to this booking';
      END IF;
    ELSIF v_booking.payment_status IN ('unpaid', 'processing', 'failed') THEN
      UPDATE public.bookings
         SET payment_status = 'paid',
             razorpay_payment_id = p_payment_id,
             paid_at = pg_catalog.now(),
             payment_order_lock_token = NULL,
             payment_order_lock_expires_at = NULL
       WHERE id = v_booking.id;
    ELSE
      RAISE EXCEPTION 'Invalid booking payment state';
    END IF;
  ELSE
    -- A late failure must never downgrade a paid or refunded booking.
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

  RETURN pg_catalog.jsonb_build_object('duplicate', false);
END;
$$;

REVOKE ALL ON FUNCTION public.claim_razorpay_order_creation(uuid, uuid, uuid, integer)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.link_razorpay_order(uuid, uuid, uuid, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_razorpay_order_creation(uuid, uuid)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.confirm_razorpay_payment(uuid, uuid, text, text, bigint, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_razorpay_payment_webhook(text, text, text, text, bigint, text)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.claim_razorpay_order_creation(uuid, uuid, uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.link_razorpay_order(uuid, uuid, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_razorpay_order_creation(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.confirm_razorpay_payment(uuid, uuid, text, text, bigint, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.process_razorpay_payment_webhook(text, text, text, text, bigint, text) TO service_role;

NOTIFY pgrst, 'reload schema';
