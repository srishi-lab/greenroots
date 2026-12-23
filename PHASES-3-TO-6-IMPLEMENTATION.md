# GreenRoots consolidated implementation notes (Phases 3–6)

## Phase 3 — AI planner
The current AI provider abstraction remains in place (Ollama/OpenAI). The planner now returns fruit-tree candidates in the user's latest test, but visual soil claims and generic explanations still require further model/prompt validation. Do not treat the planner as horticultural certification.

## Phase 4 — Experience
Existing landing page, plant-selection flow, and planner are retained. Authentication and dashboard screens have been upgraded to match the green visual system. Review on phone and desktop before release.

## Phase 5 — Authentication
Login and signup now use Supabase Auth REST endpoints. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. Email confirmation behaviour follows the Supabase project's Auth settings. The session is stored in browser localStorage; this is a pragmatic client-side starter and should be upgraded to secure server-managed cookies before production.

## Phase 6 — Database
`supabase/schema.sql` creates a bookings table with ownership and Row Level Security. Run it in the Supabase SQL Editor. Dashboard reads the signed-in user's bookings through the Supabase REST API. Booking creation is not yet wired into the checkout flow, and payment processing is not implemented. Do not represent a booking as paid or planted until a trusted payment/operations workflow exists.

## Setup
1. Copy `.env.example` to `.env.local` and fill the Supabase URL and anon key.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. `npm ci`, `npx tsc --noEmit`, `npm run build`.
4. `npm run dev`, then test `/signup`, `/login`, `/dashboard`.

## Explicitly not claimed as complete
- No live Supabase project credentials were supplied, so live auth/database calls cannot be verified here.
- Checkout payment gateway and actual booking insert are not implemented.
- OpenAI provider requires a valid API key and live test.
- AI outputs remain suggestions and require on-site verification.
