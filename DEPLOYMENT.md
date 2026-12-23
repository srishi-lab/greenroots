# GreenRoots — deployment and launch runbook

This guide is the operational checklist for deploying the current Next.js MVP. Completing these steps requires access to your own Supabase, Razorpay, Vercel and (if enabled) OpenAI/Resend accounts. This repository update does not deploy the site or configure those accounts automatically.

## 1. Before deployment

- Keep Razorpay in **Test Mode** until all test cases pass and you have deliberately approved live payments.
- Confirm the Supabase project is the intended production project. Do not use a development database for real customers.
- Ensure the repository does not contain `.env.local`, API keys, service-role keys, payment secrets, private customer data or database exports.
- Review the current tree catalogue, prices, delivery/planting coverage and customer-facing claims. A booking request is not proof that a tree has been planted.

## 2. Supabase database

Run the SQL files in order in Supabase Dashboard → SQL Editor, if they have not already been applied:

1. `supabase/schema.sql`
2. `supabase/phase-7-8-migration.sql`
3. `supabase/phase-9-to-12-migration.sql`
4. `supabase/booking-data-compatibility-migration.sql`
5. `supabase/payment-hardening-migration.sql`

Do not rerun migrations blindly on a database that already contains later changes. Review the SQL and current schema first, take a backup, and resolve any conflicts before applying.

The compatibility migration adds `total_amount`, `email`, `house`, and `street`, which the current booking API uses, and keeps the legacy `address_line` column populated. Review the existing schema and take a backup before applying it.

Then:
- Confirm `bookings` and `admin_users` have RLS enabled.
- Confirm the `garden-photos` bucket is private and limited to JPG, PNG and WebP, 8 MB.
- Add your own authenticated Supabase user to `public.admin_users` using the SQL comment at the end of `phase-7-8-migration.sql` (replace the placeholder email with your exact sign-in email). Do not make all authenticated users admins.
- Verify a normal customer can only read their own bookings and photos.
- Verify an unlisted user cannot access admin actions or other customers' records.

## 3. Vercel environment variables

Import the GitHub repository into Vercel and set the following in Project Settings → Environment Variables. Add them for Production (and Preview only if you intentionally want a separate test setup).

Required for booking and server-side database operations:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Required for Razorpay checkout:
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

AI provider:
- Set `GREENROOTS_AI_PROVIDER=openai` for a Vercel-hosted AI planner.
- Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL=gpt-4.1-mini`.
- `OLLAMA_URL=http://127.0.0.1:11434/api/chat` only works when the Next.js server and Ollama are on the same machine. A Vercel server cannot access Ollama running on your Mac. Do not choose `ollama` for Vercel unless you have deployed a reachable, secured Ollama service and configured its URL accordingly.

Optional email:
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (must be a sender/domain verified with Resend)

Important:
- Never set service-role, Razorpay secret, webhook secret, Resend key or OpenAI key as `NEXT_PUBLIC_*`.
- Never paste secrets into GitHub, issue trackers, chat messages or screenshots.
- Redeploy after changing environment variables.

## 4. Razorpay webhook

In Razorpay Dashboard, configure a webhook endpoint:

`https://YOUR-PRODUCTION-DOMAIN/api/payments/webhook`

Use the same exact value for `RAZORPAY_WEBHOOK_SECRET` in Vercel as the secret entered in Razorpay. Subscribe at minimum to:
- `payment.captured`
- `payment.failed`

The handler also understands `order.paid`. Subscribe to `payment.captured`, `payment.failed`, and `order.paid` if available in your Razorpay dashboard. The payment-hardening migration creates the webhook event ledger and a unique payment-ID constraint. After saving the webhook, use Razorpay's test tooling and confirm both the delivery response and the booking row's `payment_status` in Supabase. HTTP 200 alone does not prove the database was updated.

Do not use the temporary ngrok URL for production. ngrok is suitable only for local webhook testing while the tunnel is active.

## 5. Local verification

From the project directory:

```bash
npm ci
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

If lint reports existing warnings or errors, inspect them rather than suppressing them globally. Do not run `npm audit fix --force` without reviewing the dependency changes and compatibility impact.

## 6. End-to-end acceptance checklist

Use test accounts and Razorpay test credentials:

- [ ] Landing page loads on desktop and mobile.
- [ ] Sign-up, sign-in, refresh and sign-out work.
- [ ] Customer A cannot read Customer B's bookings or garden photos.
- [ ] Booking form rejects invalid fields and computes price from the server catalogue.
- [ ] Booking is persisted and appears in the customer's dashboard.
- [ ] Customer cannot change booking status or payment fields directly.
- [ ] Non-admin cannot access admin actions.
- [ ] Admin can update a booking status; invalid status values are rejected.
- [ ] Razorpay test order amount matches the server-side booking total.
- [ ] Successful test payment is verified server-side and changes payment status to paid.
- [ ] Failed payment does not become paid.
- [ ] Webhook signature mismatch is rejected.
- [ ] A valid webhook updates the correct booking.
- [ ] Re-delivering the same webhook event returns a duplicate acknowledgement and does not change the booking again.
- [ ] A late `payment.failed` event cannot downgrade a captured payment.
- [ ] Dismissing checkout reconciles the order's payment attempts before returning the booking to unpaid/failed.
- [ ] Booking success page reflects the database, not a URL query parameter.
- [ ] AI planner works with the selected hosted provider; failures are shown clearly.
- [ ] Email works only if Resend is configured; booking persistence must still succeed if email is unavailable.
- [ ] No secrets appear in browser bundles, page source, logs or Git history.

## 7. AI and operational limitations

The garden planner is advisory. A photograph cannot establish soil quality, drainage, exact dimensions, underground utilities or daily sunlight duration. Verify these on site and consult local horticulture guidance before planting.

The current app can accept bookings and payments, but actual planting fulfilment, stock, local partners, refunds, customer support and proof-of-planting operations must be arranged by the GreenRoots team. Do not advertise these as operational until they are in place.

## 8. Go-live gate

Only switch Razorpay to Live Mode after:
1. Test-mode acceptance checks pass.
2. Production Supabase policies and admin allow-list are verified.
3. Production domain and webhook are configured.
4. Refund, cancellation, support, privacy and terms information are published.
5. Pricing, taxes/fees, planting availability and fulfilment responsibility are confirmed.
6. A small live transaction and refund have been tested under your own controlled process.

Keep a known-good deployment available so you can roll back if a release causes errors.
