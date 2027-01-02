-- ============================================================================
-- AiAon Tech — Zero-PII Traffic & Conversion Funnel Events (PDPA 100% Safe)
-- ============================================================================
-- Stores anonymous page views, LINE CTA clicks, and checkout clicks so
-- Daily Mall Healthcheck (09:22) and Weekly CEO Brief (Sun 19:00) can report:
--   1. Daily & 7-day site views + Top 3 hottest pages
--   2. Funnel conversion: Page Views -> LINE/Checkout Clicks -> Paid SlipOK
-- ============================================================================

create table if not exists public.site_funnel_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view', 'line_cta', 'checkout_click')),
  path text not null,
  referrer_host text,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_funnel_events_created_at
  on public.site_funnel_events (created_at desc);

create index if not exists idx_site_funnel_events_type_created
  on public.site_funnel_events (event_type, created_at desc);

alter table public.site_funnel_events enable row level security;

-- Lock down public access; only service_role (API route & GitHub Actions) reads/writes
drop policy if exists "Service role full access on site_funnel_events" on public.site_funnel_events;
create policy "Service role full access on site_funnel_events"
  on public.site_funnel_events
  for all
  to service_role
  using (true)
  with check (true);
