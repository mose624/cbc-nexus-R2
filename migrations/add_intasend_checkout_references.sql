-- Add server-side IntaSend identifiers without changing the existing M-Pesa columns or flow.
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS intasend_checkout_id text,
  ADD COLUMN IF NOT EXISTS intasend_signature text;

ALTER TABLE public.global_teachers
  ADD COLUMN IF NOT EXISTS intasend_checkout_id text,
  ADD COLUMN IF NOT EXISTS intasend_signature text;

CREATE INDEX IF NOT EXISTS purchases_intasend_checkout_idx
  ON public.purchases (intasend_checkout_id);
CREATE INDEX IF NOT EXISTS global_teachers_intasend_checkout_idx
  ON public.global_teachers (intasend_checkout_id);

COMMENT ON COLUMN public.purchases.intasend_checkout_id IS
  'IntaSend hosted checkout ID for international payment verification.';
COMMENT ON COLUMN public.global_teachers.intasend_checkout_id IS
  'IntaSend hosted checkout ID for international payment verification.';
