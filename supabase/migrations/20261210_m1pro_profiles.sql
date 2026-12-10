-- M1Pro User Progress, Weakness Bank, Bookmarks, Credits, Rank & Boss Raid Badges (Idempotent)
create table if not exists public.m1pro_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'นักเรียนเตรียมสอบ ม.1',
  major text not null default 'ห้องเรียนพิเศษ Gifted (วิทย์-คณิต)',
  area text not null default 'เตรียมสอบเข้า ม.1 โรงเรียนดัง',
  is_pro boolean not null default false,
  credits integer not null default 0,
  daily_quota_date text,
  daily_quota_left integer not null default 15,
  stats_json jsonb not null default '{"answered":0,"correct":0,"streak":1,"boss_badges":[],"boss_wins":0}'::jsonb,
  wrong_bank_json jsonb not null default '{}'::jsonb,
  bookmarks_json jsonb not null default '[]'::jsonb,
  subject_stats_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.m1pro_profiles enable row level security;

drop policy if exists "Users can view own m1pro profile" on public.m1pro_profiles;
create policy "Users can view own m1pro profile"
  on public.m1pro_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own m1pro profile" on public.m1pro_profiles;
create policy "Users can insert own m1pro profile"
  on public.m1pro_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own m1pro profile" on public.m1pro_profiles;
create policy "Users can update own m1pro profile"
  on public.m1pro_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
