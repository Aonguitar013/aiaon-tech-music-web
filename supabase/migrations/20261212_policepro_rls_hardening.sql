-- ============================================================================
-- PolicePro User Profiles + RLS Hardening Trigger (Exam Arena Engine V2.5)
-- Run once in Supabase SQL Editor (Idempotent & Safe to re-run)
-- Standard: Primary Key = `user_id` across all queries and API routes
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.policepro_profiles (
  user_id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name       TEXT NOT NULL DEFAULT 'ว่าที่นายสิบตำรวจ',
  major              TEXT NOT NULL DEFAULT 'สายปราบปราม',
  area               TEXT NOT NULL DEFAULT 'บช.น. (นครบาล)',
  is_pro             BOOLEAN NOT NULL DEFAULT FALSE,                -- 🔒 Server-Only (Trigger Locked)
  credits            INTEGER NOT NULL DEFAULT 0,                    -- 🔒 Server-Only (Trigger Locked)
  daily_quota_date   TEXT,                                          -- YYYY-MM-DD (Asia/Bangkok UTC+7)
  daily_quota_left   INTEGER NOT NULL DEFAULT 15,                   -- 🔒 Server-Only (Trigger Locked)
  stats_json         JSONB NOT NULL DEFAULT '{"answered":0,"correct":0,"streak":1,"boss_badges":[],"boss_wins":0}'::jsonb,
  wrong_bank_json    JSONB NOT NULL DEFAULT '{}'::jsonb,            -- { "<qId>": missCount }
  bookmarks_json     JSONB NOT NULL DEFAULT '[]'::jsonb,            -- [qId, ...]
  subject_stats_json JSONB NOT NULL DEFAULT '{}'::jsonb,            -- { "<category>": { ok, n } }
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.policepro_profiles IS
  'User profiles, progress, and server-protected entitlements for PolicePro (Police NST Exam Arena)';

ALTER TABLE public.policepro_profiles ENABLE ROW LEVEL SECURITY;

-- Own-row policies (privileged entitlement columns & stats_json keys are locked by trigger below)
DROP POLICY IF EXISTS "Users can view own policepro profile" ON public.policepro_profiles;
DROP POLICY IF EXISTS "policepro_select_own" ON public.policepro_profiles;
CREATE POLICY "policepro_select_own" ON public.policepro_profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own policepro profile" ON public.policepro_profiles;
DROP POLICY IF EXISTS "policepro_insert_own" ON public.policepro_profiles;
CREATE POLICY "policepro_insert_own" ON public.policepro_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own policepro profile" ON public.policepro_profiles;
DROP POLICY IF EXISTS "policepro_update_own" ON public.policepro_profiles;
CREATE POLICY "policepro_update_own" ON public.policepro_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 🔒 RLS Hardening Trigger: trg_policepro_protect_entitlements
-- Blocks direct client (`authenticated` / `anon`) mutations to entitlement
-- columns and server-owned keys inside `stats_json` (raises SQLSTATE 42501).
-- Server-verified Next.js API routes write via `service_role` (adminClient.ts).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.trg_policepro_protect_entitlements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
  v_protected_update_keys TEXT[] := ARRAY[
    'proExpiresAt',
    'lastProPlan',
    'lastProPaidAt',
    'battle',
    'streak',
    'lastStreakDate',
    'streakMilestones',
    'answered_today',
    'aiQuota',
    'tutorSheetQuota',
    'trialMockUsed',
    'trialMockUsedAt',
    'boss_badges',
    'boss_wins',
    'unlocked_tracks'
  ];
  v_protected_insert_keys TEXT[] := ARRAY[
    'proExpiresAt',
    'lastProPlan',
    'lastProPaidAt',
    'battle',
    'lastStreakDate',
    'streakMilestones',
    'answered_today',
    'aiQuota',
    'tutorSheetQuota',
    'trialMockUsed',
    'trialMockUsedAt',
    'unlocked_tracks'
  ];
  v_key TEXT;
  v_old_stats JSONB;
  v_new_stats JSONB;
BEGIN
  -- Determine caller role from PostgREST JWT claim or Postgres session user
  v_role := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    current_user
  );

  -- Allow privileged server / admin roles to modify entitlement fields freely
  IF v_role IN ('service_role', 'postgres', 'supabase_admin') THEN
    RETURN NEW;
  END IF;

  v_new_stats := COALESCE(NEW.stats_json, '{}'::jsonb);

  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.is_pro, FALSE) IS TRUE
       OR COALESCE(NEW.credits, 0) <> 0
       OR COALESCE(NEW.daily_quota_left, 15) > 15
    THEN
      RAISE EXCEPTION 'Forbidden entitlement insert on policepro_profiles'
        USING ERRCODE = '42501';
    END IF;

    -- Default stats_json initializes streak = 1; reject forged streak > 1
    IF (v_new_stats ? 'streak') AND COALESCE((v_new_stats->>'streak')::INTEGER, 1) > 1 THEN
      RAISE EXCEPTION 'Forbidden stats_json.streak insert on policepro_profiles'
        USING ERRCODE = '42501';
    END IF;

    FOREACH v_key IN ARRAY v_protected_insert_keys LOOP
      IF v_new_stats ? v_key THEN
        RAISE EXCEPTION 'Forbidden stats_json key (%) insert on policepro_profiles', v_key
          USING ERRCODE = '42501';
      END IF;
    END LOOP;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.is_pro IS DISTINCT FROM OLD.is_pro
       OR NEW.credits IS DISTINCT FROM OLD.credits
       OR NEW.daily_quota_left IS DISTINCT FROM OLD.daily_quota_left
       OR NEW.daily_quota_date IS DISTINCT FROM OLD.daily_quota_date
    THEN
      RAISE EXCEPTION 'Forbidden entitlement column mutation on policepro_profiles'
        USING ERRCODE = '42501';
    END IF;

    v_old_stats := COALESCE(OLD.stats_json, '{}'::jsonb);
    FOREACH v_key IN ARRAY v_protected_update_keys LOOP
      IF (v_new_stats -> v_key) IS DISTINCT FROM (v_old_stats -> v_key) THEN
        RAISE EXCEPTION 'Forbidden stats_json key (%) mutation on policepro_profiles', v_key
          USING ERRCODE = '42501';
      END IF;
    END LOOP;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_policepro_protect_entitlements ON public.policepro_profiles;
DROP TRIGGER IF EXISTS policepro_protect_entitlements ON public.policepro_profiles;

CREATE TRIGGER trg_policepro_protect_entitlements
  BEFORE INSERT OR UPDATE ON public.policepro_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_policepro_protect_entitlements();
