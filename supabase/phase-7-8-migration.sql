-- GreenRoots Phase 7-8 migration
-- Run once in Supabase SQL Editor. Keeps garden photos private.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS photo_path text;

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can verify their own admin access" ON public.admin_users;
CREATE POLICY "Admins can verify their own admin access"
ON public.admin_users FOR SELECT TO authenticated
USING (auth.uid() = user_id);

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT SELECT, INSERT ON public.bookings TO authenticated;
GRANT UPDATE (status) ON public.bookings TO authenticated;

DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;
CREATE POLICY "Admins can view all bookings"
ON public.bookings FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins can update booking status" ON public.bookings;
CREATE POLICY "Admins can update booking status"
ON public.bookings FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('garden-photos', 'garden-photos', false, 8388608, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp'];

DROP POLICY IF EXISTS "Users upload their own garden photos" ON storage.objects;
CREATE POLICY "Users upload their own garden photos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'garden-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users and admins read garden photos" ON storage.objects;
CREATE POLICY "Users and admins read garden photos"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'garden-photos'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid())
  )
);

DROP POLICY IF EXISTS "Users delete their own garden photos" ON storage.objects;
CREATE POLICY "Users delete their own garden photos"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'garden-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- IMPORTANT: After running this migration, grant admin access to your own
-- account by replacing the email below with the email used to sign in:
-- INSERT INTO public.admin_users (user_id)
-- SELECT id FROM auth.users WHERE email = 'YOUR_LOGIN_EMAIL';
-- Do not expose or use the Supabase service_role key in browser code.
NOTIFY pgrst, 'reload schema';
