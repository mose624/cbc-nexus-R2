create table if not exists public.ai_certification_requests (
  id text primary key,
  learner_name text not null,
  email text,
  phone text,
  course_slug text not null,
  course_title text not null,
  final_score numeric not null,
  module_scores jsonb not null default '[]'::jsonb,
  project_title text not null,
  project_evidence text not null,
  mpesa_receipt text not null,
  payment_number text not null default '0798462815',
  certification_fee numeric not null default 250,
  status text not null default 'pending_payment_verification',
  payment_verified_at timestamptz,
  payment_verified_by text,
  certificate_id text,
  created_at timestamptz not null default now()
);
create index if not exists ai_cert_requests_status_idx on public.ai_certification_requests(status);
create index if not exists ai_cert_requests_receipt_idx on public.ai_certification_requests(mpesa_receipt);
alter table public.ai_certification_requests enable row level security;
drop policy if exists "Admin/service role manages certification requests" on public.ai_certification_requests;
create policy "Admin/service role manages certification requests"
on public.ai_certification_requests for all
to service_role using (true) with check (true);

-- International AI Academy certificate checkout (Paystack).
-- Existing Kenyan M-Pesa receipt workflow and KSh 250 fee remain unchanged.
alter table public.ai_certification_requests add column if not exists payment_reference text;
alter table public.ai_certification_requests add column if not exists payment_provider text;
alter table public.ai_certification_requests add column if not exists customer_email text;
alter table public.ai_certification_requests add column if not exists currency text not null default 'KES';
create unique index if not exists ai_cert_requests_payment_reference_uidx on public.ai_certification_requests(payment_reference) where payment_reference is not null;

alter table public.ai_certification_requests add column if not exists eligibility_verified_at timestamptz;
alter table public.ai_certification_requests add column if not exists eligibility_verified_by text;
