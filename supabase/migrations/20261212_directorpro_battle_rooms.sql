-- ============================================================================
-- DirectorPro Live 6-Digit Friend Match Rooms (Exam Arena Engine V2.5)
-- Fail-Closed Zero-Trust RLS: 100% access via Next.js Service Role API only
-- Run once in Supabase SQL Editor (Idempotent & Safe to re-run)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.directorpro_battle_rooms (
  room_code        TEXT PRIMARY KEY,
  status           TEXT NOT NULL DEFAULT 'waiting', -- waiting | playing | finished
  subject          TEXT NOT NULL DEFAULT 'all',
  match_seq        INTEGER NOT NULL DEFAULT 1,
  question_ids     JSONB NOT NULL DEFAULT '[]'::jsonb,
  host_id          TEXT NOT NULL,
  host_name        TEXT NOT NULL,
  host_div         INTEGER NOT NULL DEFAULT 5,
  guest_id         TEXT,
  guest_name       TEXT,
  guest_div        INTEGER DEFAULT 5,
  current_q        INTEGER NOT NULL DEFAULT 0,
  round_started_at TIMESTAMPTZ,
  answers_json     JSONB NOT NULL DEFAULT '{}'::jsonb,
  host_score       INTEGER NOT NULL DEFAULT 0,
  guest_score      INTEGER NOT NULL DEFAULT 0,
  host_rematch     BOOLEAN NOT NULL DEFAULT FALSE,
  guest_rematch    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at       TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes')
);

CREATE INDEX IF NOT EXISTS idx_directorpro_battle_rooms_expires
  ON public.directorpro_battle_rooms (expires_at);

-- Fail-Closed Zero-Trust RLS: enable RLS with NO public policy + explicit REVOKE
ALTER TABLE public.directorpro_battle_rooms ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.directorpro_battle_rooms FROM anon, authenticated;

COMMENT ON TABLE public.directorpro_battle_rooms IS
  'Live 6-digit Friend Match rooms for DirectorPro 1v1 Ranked Battle Arena (School Director / Deputy Director OBEC)';
