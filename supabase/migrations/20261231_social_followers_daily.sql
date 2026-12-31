-- ============================================================================
-- 📈 AiAon Tech — Social & Web Followers Daily Snapshot Table (Phase 1)
-- Tracks: Facebook, Instagram, LINE OA, YouTube, Web Members (aiaon.tech)
-- Run once in Supabase SQL Editor: https://supabase.com/dashboard
-- ============================================================================

create table if not exists public.social_followers_daily (
  id bigint generated always as identity primary key,
  snapshot_date date not null,
  platform text not null check (
    platform in ('facebook', 'instagram', 'line_oa', 'youtube', 'web_members', 'tiktok', 'threads')
  ),
  account_label text not null default '',
  followers_count bigint not null default 0,
  extra_metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint social_followers_daily_date_platform_uq unique (snapshot_date, platform)
);

create index if not exists idx_social_followers_platform_date
  on public.social_followers_daily (platform, snapshot_date desc);

-- Private analytics table: RLS enabled, no anon/authenticated policies.
-- GitHub Actions & backend scripts access via SUPABASE_SERVICE_ROLE_KEY.
alter table public.social_followers_daily enable row level security;

comment on table public.social_followers_daily is
  'Daily follower snapshots across FB, IG, LINE OA, YouTube, and aiaon.tech web members.';
