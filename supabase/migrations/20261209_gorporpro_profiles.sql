-- GorPorPro User Progress, Weakness Bank, Bookmarks & Credits (Isolated from KruRank)
create table if not exists public.gorporpro_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'ผู้เตรียมสอบ ก.พ.',
  major text not null default 'ปริญญาตรี',
  area text not null default 'สอบ ก.พ. ภาค ก (e-Exam)',
  is_pro boolean not null default false,
  credits integer not null default 0,
  daily_quota_date text,
  daily_quota_left integer not null default 15,
  stats_json jsonb not null default '{"answered":0,"correct":0,"streak":1}'::jsonb,
  wrong_bank_json jsonb not null default '{}'::jsonb,
  bookmarks_json jsonb not null default '[]'::jsonb,
  subject_stats_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.gorporpro_profiles enable row level security;

drop policy if exists "Users can view own gorporpro profile" on public.gorporpro_profiles;
create policy "Users can view own gorporpro profile"
  on public.gorporpro_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own gorporpro profile" on public.gorporpro_profiles;
create policy "Users can insert own gorporpro profile"
  on public.gorporpro_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own gorporpro profile" on public.gorporpro_profiles;
create policy "Users can update own gorporpro profile"
  on public.gorporpro_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
