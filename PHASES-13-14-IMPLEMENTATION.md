# GreenRoots — Phases 13–14

## Phase 13: operational hardening and deployment preparation

- Added a complete `.env.example` covering Supabase, server-only service role, Razorpay, AI and optional Resend configuration.
- Added `DEPLOYMENT.md` with Supabase migration order, admin allow-list setup, Vercel environment configuration, Razorpay webhook setup, local build checks and acceptance tests.
- Added baseline response headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and a restrictive `Permissions-Policy`.
- Hardened the admin booking status endpoint with UUID validation, safe JSON parsing, strict status allow-list validation, server-side admin verification and HTML escaping for email content.
- Optional status email provider failures are logged without undoing a successfully saved booking status.

## Phase 14: launch readiness and showcase preparation

- Replaced the generic starter README with GreenRoots-specific project, local setup, database and deployment instructions.
- Documented production constraints: local Ollama is not reachable from Vercel, hosted AI requires server-side configuration, and actual planting fulfilment must be arranged separately.
- Added a launch acceptance checklist covering customer isolation, admin authorization, booking, payment verification, webhook signatures, AI and email.
- Added explicit go-live gates; Razorpay must remain in Test Mode until the production checks and operational policies are complete.

## Verification status

These are source and documentation changes only. They have not been run against the user's live Supabase, Razorpay, Resend, OpenAI or Vercel accounts. Run the commands in `DEPLOYMENT.md` on the target Mac and complete the end-to-end checklist before describing the website as production-ready. No live deployment or live payment has been performed by this update.
