-- KruRank Major Add-on Demand Voting (Collects real user demand before producing Major Add-ons)
create table if not exists public.krurank_major_votes (
  voter_key text primary key,
  user_id uuid references auth.users(id) on delete set null,
  major_key text not null,
  custom_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_krurank_major_votes_major_key
  on public.krurank_major_votes(major_key);

alter table public.krurank_major_votes enable row level security;
-- Managed server-side via Service Role API (/api/krurank/major-demand)
