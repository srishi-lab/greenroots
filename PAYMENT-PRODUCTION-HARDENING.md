# GreenRoots payment production-hardening follow-up

## Changes in this pass

- Added a database lease for Razorpay order creation so concurrent requests for one booking cannot simultaneously create orders.
- Added guarded database RPCs to claim, link, and release an order-creation lease.
- Changed customer payment verification to call an atomic database function after validating the Razorpay signature and fetching the captured payment from Razorpay.
- Made already-paid verification idempotent only when the stored payment ID matches.
- Prevented `refunded` bookings from being changed back to `paid`.
- Hardened the atomic webhook SQL function with explicit NULL/format checks and a locked booking state transition.
- Set security-definer function search paths to empty and schema-qualified application objects.
- Restricted execution of the new RPC functions to `service_role`.

## Required Supabase migration

Apply `supabase/payment-production-hardening-migration.sql` only after:
1. `phase-9-to-12-migration.sql`
2. `payment-hardening-migration.sql`
3. `payment-webhook-atomic-migration.sql`

The current database inspection supplied for this project showed the webhook table, unique booking order index, payment-ID unique index, and webhook RPC already exist. This follow-up migration replaces the webhook RPC and adds the order-creation lease columns and RPCs.

Back up the database first. Run the migration in Supabase SQL Editor and confirm it completes without errors. Then verify the functions exist and are executable by `service_role`, not `anon` or `authenticated`.

## Important operational behavior

- An order-creation lease lasts 120 seconds. A concurrent request receives HTTP 409 and `Retry-After`.
- A definite Razorpay 4xx rejection releases the lease.
- A timeout, 5xx response, malformed success response, or uncertain link operation retains the lease until expiry. This deliberately prevents immediate duplicate order creation but can temporarily require the customer to wait.
- An external Razorpay order could still be created while the network response is lost. The lease prevents concurrent creation during the window, but no database transaction can atomically include Razorpay's external API. Reconcile orphaned orders using Razorpay dashboard/order records before retrying manually.
- This does not implement refunds, chargebacks, automatic reconciliation jobs, or a full payment ledger. Those remain outside this patch.

## Test plan — Razorpay Test Mode only

1. Create a booking and start payment once; verify exactly one linked Razorpay order.
2. Send two concurrent create-order requests for the same booking; expect one order-creation claim and one HTTP 409.
3. Retry while a valid order exists; expect the same order ID.
4. Simulate a clear provider 4xx; confirm the lease is released.
5. Simulate timeout/5xx; confirm another request is blocked until lease expiry.
6. Complete a captured test payment; verify the booking becomes `paid` with the matching payment ID.
7. Call verification again with the same payment; expect idempotent success.
8. Try a different payment ID for the already-paid booking; expect rejection.
9. Deliver the same webhook event twice; expect the second delivery to return `duplicate: true`.
10. Deliver `payment.failed` after `payment.captured`; confirm paid status is not downgraded.
11. Attempt to mark a refunded booking paid; expect rejection.
12. Attempt to attach the same Razorpay payment ID to a second booking; expect rejection.
13. Send invalid webhook signature, wrong amount, wrong currency, malformed IDs, and unknown order; verify no booking is marked paid.

## Verification status

The ZIP structure and SQL/source text were checked when this archive was created. TypeScript, ESLint, Next.js build, SQL execution against the user's Supabase project, Razorpay Test Mode flows, and concurrent-request behavior have NOT been run here. Do not treat this as production approval. Keep Razorpay in Test Mode until all checks pass.
