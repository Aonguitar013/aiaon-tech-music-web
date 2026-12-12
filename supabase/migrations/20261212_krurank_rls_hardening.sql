-- KruRank RLS Hardening: Prevent direct client (`authenticated` / `anon`) tampering with
-- server-managed entitlement, quota, major add-on, and battle fields on `public.krurank_profiles`.
-- Server-verified Next.js API routes write these fields using `service_role` via `getKruRankAdminWriter`.
-- Safe & idempotent: can be run directly in Supabase SQL Editor.

create or replace function public.krurank_protect_entitlements()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_protected_keys text[] := array[
    'unlocked_majors',
    'proExpiresAt',
    'lastProPlan',
    'lastProPaidAt',
    'aiQuota',
    'trialMockUsed',
    'trialMockUsedAt',
    'battle',
    'answered_today',
    'streak',
    'lastStreakDate',
    'streakMilestones'
  ];
  v_key text;
  v_old_stats jsonb;
  v_new_stats jsonb;
begin
  -- Determine caller role from PostgREST JWT claim or Postgres session user
  v_role := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    current_user
  );

  -- Allow privileged server / admin roles to modify entitlement columns freely
  if v_role in ('service_role', 'postgres', 'supabase_admin') then
    return new;
  end if;

  v_new_stats := coalesce(new.stats_json, '{}'::jsonb);

  if tg_op = 'INSERT' then
    if coalesce(new.is_pro, false) is true
       or coalesce(new.credits, 0) <> 0
       or coalesce(new.daily_quota_left, 15) > 15
    then
      raise exception 'Forbidden: cannot initialize privileged entitlement columns from client'
        using errcode = '42501';
    end if;

    foreach v_key in array v_protected_keys loop
      if v_new_stats ? v_key then
        raise exception 'Forbidden: cannot initialize protected stats_json key (%) from client', v_key
          using errcode = '42501';
      end if;
    end loop;

    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.is_pro is distinct from old.is_pro
       or new.credits is distinct from old.credits
       or new.daily_quota_left is distinct from old.daily_quota_left
       or new.daily_quota_date is distinct from old.daily_quota_date
    then
      raise exception 'Forbidden: cannot modify server-managed entitlement or quota columns from client'
        using errcode = '42501';
    end if;

    v_old_stats := coalesce(old.stats_json, '{}'::jsonb);
    foreach v_key in array v_protected_keys loop
      if (v_new_stats -> v_key) is distinct from (v_old_stats -> v_key) then
        raise exception 'Forbidden: cannot modify protected stats_json key (%) from client', v_key
          using errcode = '42501';
      end if;
    end loop;

    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_krurank_protect_entitlements on public.krurank_profiles;

create trigger trg_krurank_protect_entitlements
  before insert or update on public.krurank_profiles
  for each row
  execute function public.krurank_protect_entitlements();
