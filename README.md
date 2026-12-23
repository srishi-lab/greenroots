# GreenRoots

GreenRoots is a tree and garden planting booking MVP built with Next.js, React, TypeScript and Tailwind CSS. Customers can explore planting options, submit a booking request, upload a private garden photo, and view their booking/payment status. Admin users can review bookings and update fulfilment status. The AI garden planner provides provisional suggestions and requires on-site verification.

## Local development

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:3000.

Configure Supabase and the server-only environment variables in `.env.local` before testing authentication, booking persistence or payment flows. Never commit `.env.local`.

## Build and checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Database setup

See the SQL files in `supabase/`. Apply them in order only after reviewing the target database and checking which migrations have already been applied.

## Deployment

Read [DEPLOYMENT.md](./DEPLOYMENT.md) before deploying. In particular, a Vercel deployment cannot access Ollama running on your Mac; use the OpenAI provider or a separately hosted, secured AI service.

## Existing implementation notes

- [Phases 3–6](./PHASES-3-TO-6-IMPLEMENTATION.md)
- [Phases 7–12](./PHASES-7-TO-12-IMPLEMENTATION.md)\n- [Phases 13–14](./PHASES-13-14-IMPLEMENTATION.md)

GreenRoots is a software MVP, not a guarantee of tree availability or completed planting. Confirm local operations, site conditions and fulfilment before accepting real customer commitments.
