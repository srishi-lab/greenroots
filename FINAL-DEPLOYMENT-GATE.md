# GreenRoots — final deployment gate

Generated from the supplied `greenroots-audited.zip` snapshot.

## Current decision

**NOT YET CLEARED FOR PRODUCTION DEPLOYMENT.** The source snapshot contains the payment hardening changes and a deployment runbook, but a deployable release cannot be certified from source inspection alone. The required third-party accounts, production environment, database state, and end-to-end tests are outside this archive.

## Checks performed in this environment

| Check | Result |
|---|---|
| Project archive extraction | Passed |
| `.env.local` in delivered archive | Not present |
| Payment/webhook source review | Reviewed |
| Supabase migration sequence | Documented in `DEPLOYMENT.md` |
| Dependency installation (`npm ci`) | Did not complete in the available execution window |
| TypeScript (`tsc --noEmit`) | Not run; local install has no executable |
| ESLint (`npm run lint`) | Blocked; `eslint` executable unavailable/permission denied |
| Next production build (`npm run build`) | Blocked; `next` executable unavailable/permission denied |
| Supabase migration execution | Not run; requires project access |
| Razorpay test scenarios | Not run; requires account credentials and deployed endpoint |
| Vercel deployment | Not run; requires project/account access |

Do not interpret the earlier successful Razorpay webhook delivery as proof that all failure, replay, race, access-control, and production-domain cases pass.

## Required actions before first deployment

1. **Secrets:** Confirm no credentials are committed. If the previously supplied original ZIP's `.env.local` contained real secrets, rotate those credentials. Add current values only in Vercel environment settings.
2. **Supabase:** Back up the target database, inspect which migrations have already been applied, then apply only missing migrations in the order listed in `DEPLOYMENT.md`. Confirm RLS and private storage policies.
3. **Admin access:** Add only the intended authenticated admin user to `public.admin_users`.
4. **Razorpay:** Keep Test Mode. Configure the production webhook URL and matching webhook secret after a production domain exists.
5. **Build:** On a machine with registry access and a supported Node.js version, run:
   ```bash
   npm ci
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
   Resolve all errors before deployment.
6. **End-to-end:** Run every acceptance check in `DEPLOYMENT.md`, especially invalid signatures, duplicate event delivery, late failed event after capture, cancelled checkout, amount mismatch, customer isolation, and admin authorization.
7. **Operations:** Confirm planting coverage, supplier/partner availability, pricing, refund process, customer support, privacy policy, terms, and cancellation policy. Payment success is not proof of planting fulfilment.
8. **Deploy:** Import the repository into Vercel, configure production variables, deploy, verify the live health and customer flows, then configure Razorpay's webhook to the final HTTPS domain.

## Known limitation

This release archive is a prepared source snapshot, not a deployment to Vercel. No production credentials were available, and no remote database or payment settings were changed. Keep Razorpay in Test Mode until the test acceptance gate passes.


## Payment hardening follow-up

See `PAYMENT-PRODUCTION-HARDENING.md`. Apply `supabase/payment-production-hardening-migration.sql` after the previously listed payment migrations, then run the Test Mode matrix. This patch is not production approval; TypeScript/lint/build and live Supabase/Razorpay behavior remain unverified until tested in the project environment.
