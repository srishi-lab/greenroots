-- GreenRoots Phases 9–12: payments, server-validated booking data and operational hardening.
-- Run in Supabase Dashboard -> SQL Editor after Phase 7–8 migration.
-- Safe to re-run. Service-role operations are performed only by Next.js server routes.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS razorpay_order_id text,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id text,
  ADD COLUMN IF NOT EXISTS payment_signature text,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;

-- Keep the lifecycle values used by the admin interface.
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_status_check
  CHECK (status IN ('pending_confirmation','confirmed','planting_scheduled','planted','completed','cancelled'));

ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_payment_status_check;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_payment_status_check
  CHECK (payment_status IN ('unpaid','processing','paid','failed','refunded'));

CREATE UNIQUE INDEX IF NOT EXISTS bookings_razorpay_order_id_unique
  ON public.bookings (razorpay_order_id)
  WHERE razorpay_order_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS bookings_user_created_at_idx
  ON public.bookings (user_id, created_at DESC);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Customers can only read their own bookings. Admin access remains controlled by admin_users.
DROP POLICY IF EXISTS "Users can read own bookings" ON public.bookings;
CREATE POLICY "Users can read own bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;
CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

-- No browser role is granted write access to payment fields or booking totals.
REVOKE INSERT, UPDATE, DELETE ON public.bookings FROM anon, authenticated;
GRANT SELECT ON public.bookings TO authenticated;

-- Admin allow-list is visible only to the account being checked.
DROP POLICY IF EXISTS "Admins can verify their own admin access" ON public.admin_users;
CREATE POLICY "Admins can verify their own admin access"
  ON public.admin_users FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON public.admin_users TO authenticated;

NOTIFY pgrst, 'reload schema';
