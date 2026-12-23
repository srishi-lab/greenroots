# GreenRoots — Phases 7–12 update

This update is based on the uploaded `greenroots 12` source. It preserves the existing Ollama/OpenAI AI provider architecture, customer booking flow, garden-photo Storage flow and admin allow-list.

## Included

- **Phases 7–8 (existing, retained):** customer booking persistence, private garden-photo upload, customer dashboard, admin allow-list and status management.
- **Phase 9:** server-side booking creation with server-derived catalogue pricing; Razorpay order creation, signature verification and webhook handling.
- **Phase 10:** optional Resend transactional email on booking receipt and admin status changes. Email failure does not invalidate a saved booking.
- **Phase 11:** existing AI planner/provider architecture retained. No AI provider is silently switched; Ollama remains the default until an OpenAI key is configured and tested.
- **Phase 12:** server-side authentication validation for booking/payment/admin mutations, server-only service-role usage, input validation, payment amount verification and database migration.

## Files to apply

Merge this archive into the existing `greenroots 12` folder. Do not overwrite your `.env.local`. The archive intentionally excludes `.env.local`, `node_modules`, `.next`, and macOS metadata.

## Required Supabase migration

1. Open Supabase Dashboard → SQL Editor → New query.
2. Paste and run `supabase/phase-9-to-12-migration.sql`.
3. Keep the existing Phase 7–8 migration applied. This migration is additive and safe to re-run.
4. Ensure the `admin_users` table contains only trusted administrator user IDs.

## Environment variables

Keep the existing public Supabase URL and publishable key. Add these **server-only** values to `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

RESEND_API_KEY=
RESEND_FROM_EMAIL=
```

Never use `NEXT_PUBLIC_` on the service-role key or Razorpay secret. Never commit `.env.local`.

The server-side booking API requires `SUPABASE_SERVICE_ROLE_KEY` because browser roles are deliberately denied direct insert/update access to booking rows by the new migration. This key must only be read by server route handlers.

## Razorpay setup

- Start with Razorpay test-mode credentials.
- Configure the webhook URL as `https://YOUR_DOMAIN/api/payments/webhook`.
- Subscribe to `payment.captured` and `payment.failed`.
- Use the exact webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
- Test successful, failed, dismissed and duplicate webhook deliveries.
- The booking is created as `unpaid`; it is marked `paid` only after a valid checkout signature and Razorpay payment record confirm capture, or a valid webhook confirms capture.

## Resend setup

- Verify a sender/domain in Resend.
- Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.
- If not configured, booking and status workflows continue; email is simply skipped.

## Local verification

From the project root:

```bash
npm ci
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

TypeScript passed against this update in the preparation environment. The production build could not be completed there because Next.js attempted to download the Linux SWC binary and network access to npm was unavailable. Run the build on your Mac where the project dependencies are installed.

## End-to-end acceptance checklist

1. Sign in as a normal user.
2. Create a booking and confirm the server-calculated total matches the selected catalogue tree price × quantity.
3. Confirm the garden photo is still private and visible to its owner and authorized admins only.
4. Confirm the customer dashboard lists only that customer's bookings.
5. Confirm a non-admin receives HTTP 403 when trying to change a booking status.
6. Confirm an allow-listed admin can update status and the customer sees the update.
7. With Razorpay test credentials configured, complete a test payment and verify the payment state changes to `paid`.
8. Test an invalid signature and ensure it cannot mark a booking paid.
9. Test webhook signature rejection and duplicate delivery.
10. Test Resend delivery only after verifying the sender/domain.

## Important boundaries

This is an integration update, not a claim that live payment credentials, live email delivery, Supabase production configuration, a custom domain, hosting or a real-world planting operation have been tested. Do not accept real customer payments until the test-mode acceptance checklist is complete and live credentials/webhooks are configured.
