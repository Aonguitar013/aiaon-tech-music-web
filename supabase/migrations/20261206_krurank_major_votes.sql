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

drop policy if exists "Public can read major demand votes" on public.krurank_major_votes;
create policy "Public can read major demand votes"
  on public.krurank_major_votes for select
  using (true);

drop policy if exists "Public can insert major demand votes" on public.krurank_major_votes;
create policy "Public can insert major demand votes"
  on public.krurank_major_votes for insert
  with check (char_length(voter_key) between 3 and 80 and char_length(major_key) between 2 and 40);

drop policy if exists "Public can update major demand votes" on public.krurank_major_votes;
create policy "Public can update major demand votes"
  on public.krurank_major_votes for update
  using (true)
  with check (char_length(voter_key) between 3 and 80 and char_length(major_key) between 2 and 40);
