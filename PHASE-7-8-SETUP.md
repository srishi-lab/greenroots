# GreenRoots Phases 7–8 setup

## 1. Apply the database and Storage migration

In Supabase Dashboard → SQL Editor → New query, run `supabase/phase-7-8-migration.sql`.

This migration:
- adds `photo_path` to `public.bookings`;
- creates the `admin_users` allow-list;
- creates a private `garden-photos` Storage bucket (8 MB max; JPG/PNG/WebP);
- adds Storage policies for each user's own photos and admin photo access;
- grants admins read-all and status-update access to bookings.

## 2. Grant your account administrator access

After signing in to GreenRoots once, run this separately in Supabase SQL Editor, replacing the placeholder with the exact email address of the account you want to administer:

```sql
INSERT INTO public.admin_users (user_id)
SELECT id FROM auth.users
WHERE email = 'YOUR_LOGIN_EMAIL'
ON CONFLICT (user_id) DO NOTHING;
```

Only add trusted team accounts. Admin privileges are controlled by this database table and RLS policies, not by a client-side flag.

## 3. Test photo upload

Sign in as a normal user, start a new planting, upload a JPG/PNG/WebP image no larger than 8 MB, and complete the booking. The photo is uploaded to the private bucket and its storage path is stored in the booking row. If booking insertion fails after upload, the client attempts to remove the uploaded object.

Existing bookings created before this migration will have `photo_path = NULL`; they remain valid and will simply have no saved photo.

## 4. Admin dashboard

Open `/admin` while signed in with an account listed in `public.admin_users`. The dashboard can view all bookings, view signed photo URLs, and update the booking status.

## Security notes

- The Storage bucket is private. Photo access is through short-lived signed URLs.
- Do not put a Supabase service-role key in `.env.local` or browser code.
- This implementation continues the project's existing browser-held Supabase session approach. Before public production launch, replace it with a server-managed Supabase Auth session, add server-side validation and authoritative price calculation, and test email verification/token refresh flows.
- No payment is collected by this implementation; bookings remain pending until the team updates their status.
