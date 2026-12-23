-- GreenRoots booking data compatibility migration
-- Run after phase-9-to-12-migration.sql and before payment-hardening-migration.sql.
-- The current API stores a server-calculated total and structured address fields.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS total_amount numeric(12,2),
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS house text,
  ADD COLUMN IF NOT EXISTS street text;

-- Preserve the legacy required address_line field for existing deployments.
-- New API writes now populate it from the structured address fields.
UPDATE public.bookings
SET address_line = concat_ws(', ', house, street, city, state, pincode)
WHERE address_line IS NULL OR btrim(address_line) = '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'bookings_total_amount_nonnegative'
      AND conrelid = 'public.bookings'::regclass
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT bookings_total_amount_nonnegative
      CHECK (total_amount IS NULL OR total_amount >= 0);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
