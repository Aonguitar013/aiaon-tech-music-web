-- ============================================================================
-- DirectorPro User Profiles + Day-0 RLS Hardening (Exam Arena Engine V2.5)
-- Run once in Supabase SQL Editor (Idempotent & Safe to re-run)
-- Standard: Primary Key = `user_id` across all queries and API routes
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.directorpro_profiles (
  user_id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name       TEXT NOT NULL DEFAULT 'ผู้เตรียมสอบผู้บริหารสถานศึกษา',
  major              TEXT NOT NULL DEFAULT 'รองผู้อำนวยการสถานศึกษา (สพป./สพม.)',
  area               TEXT NOT NULL DEFAULT 'ภาคกลางและกรุงเทพมหานคร',
  is_pro             BOOLEAN NOT NULL DEFAULT FALSE,                -- 🔒 Server-Only (Trigger Locked)
  credits            INTEGER NOT NULL DEFAULT 0,                    -- 🔒 Server-Only (Trigger Locked)
  daily_quota_date   TEXT,                                          -- YYYY-MM-DD (Asia/Bangkok UTC+7)
  daily_quota_left   INTEGER NOT NULL DEFAULT 15,                   -- 🔒 Server-Only (Trigger Locked)
  stats_json         JSONB NOT NULL DEFAULT '{"answered":0,"correct":0,"streak":1}'::jsonb,
  wrong_bank_json    JSONB NOT NULL DEFAULT '{}'::jsonb,            -- { "<qId>": missCount }
  bookmarks_json     JSONB NOT NULL DEFAULT '[]'::jsonb,            -- [qId, ...]
  subject_stats_json JSONB NOT NULL DEFAULT '{}'::jsonb,            -- { "<category>": { ok, n } }
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.directorpro_profiles IS
  'User profiles, progress, and server-protected entitlements for DirectorPro (School Director / Deputy Director OBEC Exam Arena)';

ALTER TABLE public.directorpro_profiles ENABLE ROW LEVEL SECURITY;

-- Own-row policies (privileged entitlement columns & stats_json keys are locked by trigger below)
DROP POLICY IF EXISTS "directorpro_select_own" ON public.directorpro_profiles;
CREATE POLICY "directorpro_select_own" ON public.directorpro_profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "directorpro_insert_own" ON public.directorpro_profiles;
CREATE POLICY "directorpro_insert_own" ON public.directorpro_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "directorpro_update_own" ON public.directorpro_profiles;
CREATE POLICY "directorpro_update_own" ON public.directorpro_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 🔒 Day-0 RLS Hardening Trigger: trg_directorpro_protect_entitlements
-- Blocks direct client (`authenticated` / `anon`) mutations to entitlement
-- columns and server-owned keys inside `stats_json` (raises SQLSTATE 42501).
-- Server-verified Next.js API routes write via `service_role` (adminClient.ts).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.trg_directorpro_protect_entitlements()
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
    'boss_badges',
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
      RAISE EXCEPTION 'Forbidden entitlement insert on directorpro_profiles'
        USING ERRCODE = '42501';
    END IF;

    -- Default stats_json initializes streak = 1; reject forged streak > 1
    IF (v_new_stats ? 'streak') AND COALESCE((v_new_stats->>'streak')::INTEGER, 1) > 1 THEN
      RAISE EXCEPTION 'Forbidden stats_json.streak insert on directorpro_profiles'
        USING ERRCODE = '42501';
    END IF;

    FOREACH v_key IN ARRAY v_protected_insert_keys LOOP
      IF v_new_stats ? v_key THEN
        RAISE EXCEPTION 'Forbidden stats_json key (%) insert on directorpro_profiles', v_key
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
      RAISE EXCEPTION 'Forbidden entitlement column mutation on directorpro_profiles'
        USING ERRCODE = '42501';
    END IF;

    v_old_stats := COALESCE(OLD.stats_json, '{}'::jsonb);
    FOREACH v_key IN ARRAY v_protected_update_keys LOOP
      IF (v_new_stats -> v_key) IS DISTINCT FROM (v_old_stats -> v_key) THEN
        RAISE EXCEPTION 'Forbidden stats_json key (%) mutation on directorpro_profiles', v_key
          USING ERRCODE = '42501';
      END IF;
    END LOOP;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_directorpro_protect_entitlements ON public.directorpro_profiles;
DROP TRIGGER IF EXISTS directorpro_protect_entitlements ON public.directorpro_profiles;

CREATE TRIGGER trg_directorpro_protect_entitlements
  BEFORE INSERT OR UPDATE ON public.directorpro_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_directorpro_protect_entitlements();
