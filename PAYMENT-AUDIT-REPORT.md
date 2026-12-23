# GreenRoots consolidated integration audit

Audit basis: the uploaded project snapshot. This is a source-code and migration review, not a live test against the user's Supabase or Razorpay accounts.

## Changes included

1. Added a webhook event ledger keyed by Razorpay event ID (with a deterministic body hash fallback), so successful deliveries can be acknowledged as duplicates.
2. Kept webhook signature validation over the raw request body.
3. Kept payment updates conditional so a late `payment.failed` event cannot downgrade a paid booking.
4. Added a unique partial index for Razorpay payment IDs.
5. Added a checkout-dismissal reconciliation endpoint. It checks Razorpay's order payment attempts before setting the booking to `unpaid`, `failed`, or leaving it `processing`.
6. Connected the checkout modal dismissal callback to that endpoint.
7. Added the missing booking data migration for `total_amount`, `email`, `house`, and `street`.
8. Fixed booking creation to populate the legacy required `address_line` field.
9. Added the missing fields to the base schema for fresh installations.
10. Prevented the admin status API from cancelling a captured/paid booking without a refund workflow, including a conditional update to reduce the race with a concurrently captured payment.
11. Made payment status visible in the customer booking list.
12. Updated the deployment runbook with the new migration order and acceptance checks.

## Important findings from the uploaded snapshot

- The supplied `schema.sql` and migrations did not create `total_amount`, `email`, `house`, or `street`, although the current booking API inserts and reads those fields. The base schema also required `address_line`, but the booking API did not send it. This would prevent booking creation on a database built only from the supplied SQL. The compatibility migration and API fix address this mismatch.
- The prior webhook implementation was signature-verified and used conditional booking updates, but it did not persist webhook event IDs. The new event ledger adds durable duplicate-delivery tracking.
- Checkout dismissal previously only cleared the loading state. Because order creation sets `payment_status` to `processing`, a user closing checkout without paying could leave the booking looking stuck. The new endpoint reconciles the Razorpay order's attempts.
- The admin interface had no refund operation. The status API now blocks cancellation of paid bookings rather than implying that a refund has occurred.

## Required Supabase migration order

For a new database or a database that has not applied these migrations, review and apply in this order:

1. `supabase/schema.sql`
2. `supabase/phase-7-8-migration.sql`
3. `supabase/phase-9-to-12-migration.sql`
4. `supabase/booking-data-compatibility-migration.sql`
5. `supabase/payment-hardening-migration.sql`

Do not blindly rerun migrations against an existing database. Back up the database first and inspect the live schema. The payment-ID unique index can fail if historical duplicate payment IDs already exist; resolve those records before applying it.

## Tests still requiring your accounts and deployment

These cannot be honestly marked complete from a ZIP:

- Test `payment.failed` delivery and confirm `failed` in Supabase.
- Dismiss checkout with no payment and confirm the booking returns to `unpaid`.
- Dismiss checkout after a failed attempt and confirm `failed`.
- Dismiss checkout while an attempt is pending and confirm it remains `processing`.
- Deliver the same webhook event twice and confirm the second response reports a duplicate.
- Deliver a failed event after a captured event and confirm the booking remains `paid`.
- Verify invalid webhook signatures return 400.
- Verify amount/currency mismatch is rejected.
- Verify customer A cannot read customer B's booking or photo.
- Verify non-admin cannot update booking status.
- Verify admin cannot cancel a paid booking until refund processing is implemented.
- Verify customer and admin dashboards show the same payment status after refresh.
- Verify production environment variables and the production webhook URL in Vercel/Razorpay.

## Verification limitation

A local `npm ci` could not complete in this environment because the npm cache did not contain a required package and registry access was unavailable. Therefore `tsc`, ESLint, and `next build` have not been run successfully here. No claim of a passing build or production readiness is made.

## Security note about the uploaded archive

The uploaded ZIP contained a `.env.local` file. Its contents were not opened or copied into this deliverable. If it contained real Supabase service-role, Razorpay, OpenAI, Resend, or other credentials, rotate those credentials and update the corresponding deployment environment variables. Keep `.env.local` out of future uploads and source control.
