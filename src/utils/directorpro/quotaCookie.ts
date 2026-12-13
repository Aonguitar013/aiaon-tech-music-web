import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const GUEST_QUOTA_COOKIE_NAME = "directorpro_gq";
export const GUEST_DAILY_SINGLE_LIMIT = 5;
export const FREE_DAILY_SINGLE_LIMIT = 15;
export const GUEST_DAILY_TRIAL_MOCK_LIMIT = 20;
export const GUEST_LIVE_ROOM_MAX_MATCHES = 1;

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
} as const;

export interface GuestQuotaPayload {
  date: string;
  singleIds: number[];
  trialMockIds: number[];
  liveRoomMatches: number;
}

interface RawCookieData {
  d: string;
  s: number[];
  m: number[];
  lr?: number;
}

/**
 * Current date key (YYYY-MM-DD) strictly in Asia/Bangkok (UTC+7).
 * NEVER use `new Date().toISOString().slice(0, 10)`.
 */
export function getThaiDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

/**
 * ISO Week key (YYYY-Www) in Asia/Bangkok (UTC+7), resetting every Monday 00:00 Thai time.
 */
export function getThaiWeekKey(date: Date = new Date()): string {
  const thaiDateStr = getThaiDateKey(date);
  const [y, m, d] = thaiDateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = utc.getUTCDay() || 7; // Mon=1..Sun=7
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

/**
 * Alias for getThaiDateKey() — strictly Asia/Bangkok (UTC+7).
 */
export function getTodayDateStr(): string {
  return getThaiDateKey();
}

/**
 * Yesterday's date key (YYYY-MM-DD) relative to a Thai date key (Asia/Bangkok UTC+7).
 */
export function getThaiYesterdayKey(todayKey: string = getThaiDateKey()): string {
  const [y, m, d] = todayKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) - 1));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export interface StreakMilestoneDef {
  days: number;
  rpBonus: number;
  shieldBonus: number;
  label: string;
}

export const STUDY_STREAK_MILESTONES: readonly StreakMilestoneDef[] = [
  { days: 3, rpBonus: 15, shieldBonus: 0, label: "+15 RP" },
  { days: 7, rpBonus: 25, shieldBonus: 1, label: "🛡️ โล่ +1 & +25 RP" },
  { days: 14, rpBonus: 40, shieldBonus: 1, label: "🛡️ โล่ +1 & +40 RP" },
  { days: 30, rpBonus: 80, shieldBonus: 2, label: "🛡️ โล่ +2 & +80 RP" },
];

export interface StreakRewardAward {
  days: number;
  rpBonus: number;
  shieldBonus: number;
  message: string;
}

export interface StudyStreakInfo {
  streak: number;
  lastStreakDate: string | null;
  studiedToday: boolean;
  milestonesClaimed: number[];
  nextMilestone: StreakMilestoneDef | null;
}

export interface StudyStreakApplyResult extends StudyStreakInfo {
  changed: boolean;
  nextStats: Record<string, unknown>;
  reward: StreakRewardAward | null;
}

export function computeEffectiveStudyStreak(
  statsJson: unknown,
  todayKey: string = getThaiDateKey()
): StudyStreakInfo {
  const stats =
    statsJson && typeof statsJson === "object"
      ? (statsJson as Record<string, unknown>)
      : {};
  const yesterdayKey = getThaiYesterdayKey(todayKey);
  const lastDate =
    typeof stats.lastStreakDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(stats.lastStreakDate)
      ? stats.lastStreakDate
      : null;
  const rawStreak = Math.max(0, Math.floor(Number(stats.streak) || 0));
  const rawClaimed = Array.isArray(stats.streakMilestones)
    ? stats.streakMilestones
        .map((x) => Math.floor(Number(x)))
        .filter((n) => Number.isFinite(n) && n > 0)
    : [];

  const studiedToday = lastDate === todayKey;
  const isAlive = lastDate === todayKey || lastDate === yesterdayKey;
  const effectiveStreak = isAlive ? Math.max(1, rawStreak) : 0;
  const milestonesClaimed = isAlive ? Array.from(new Set(rawClaimed)) : [];
  const nextMilestone =
    STUDY_STREAK_MILESTONES.find((m) => m.days > effectiveStreak) || null;

  return {
    streak: effectiveStreak,
    lastStreakDate: lastDate,
    studiedToday,
    milestonesClaimed,
    nextMilestone,
  };
}

/**
 * Server-authoritative daily Study Streak updater (Asia/Bangkok UTC+7, Zero-Migration).
 * - First study action of today extends yesterday's streak (+1) or starts a fresh 1-day streak.
 * - Automatically credits Milestone Rewards (RP & Rank Shields) directly into stats_json.battle.
 */
export function applyDailyStudyStreak(
  statsJson: unknown,
  todayKey: string = getThaiDateKey()
): StudyStreakApplyResult {
  const baseStats: Record<string, unknown> =
    statsJson && typeof statsJson === "object"
      ? { ...(statsJson as Record<string, unknown>) }
      : { answered: 0, correct: 0, streak: 0 };

  const current = computeEffectiveStudyStreak(baseStats, todayKey);
  if (current.studiedToday) {
    return {
      ...current,
      changed: false,
      nextStats: baseStats,
      reward: null,
    };
  }

  const yesterdayKey = getThaiYesterdayKey(todayKey);
  const continuedFromYesterday = current.lastStreakDate === yesterdayKey && current.streak > 0;
  const nextStreak = continuedFromYesterday ? current.streak + 1 : 1;
  const milestonesClaimed = continuedFromYesterday ? [...current.milestonesClaimed] : [];

  let reward: StreakRewardAward | null = null;
  const hitMilestone = STUDY_STREAK_MILESTONES.find(
    (m) => m.days === nextStreak && !milestonesClaimed.includes(m.days)
  );

  const nextStats: Record<string, unknown> = {
    ...baseStats,
    streak: nextStreak,
    lastStreakDate: todayKey,
    streakMilestones: milestonesClaimed,
  };

  if (hitMilestone) {
    milestonesClaimed.push(hitMilestone.days);
    nextStats.streakMilestones = milestonesClaimed;

    const prevBattle =
      baseStats.battle && typeof baseStats.battle === "object"
        ? { ...(baseStats.battle as Record<string, unknown>) }
        : { rp: 0, wins: 0, losses: 0, winStreak: 0, maxWinStreak: 0, shields: 1 };

    const nextRp = Math.max(0, Math.floor(Number(prevBattle.rp) || 0)) + hitMilestone.rpBonus;
    const nextShields =
      Math.max(0, Math.floor(Number(prevBattle.shields) || 0)) + hitMilestone.shieldBonus;
    nextStats.battle = {
      ...prevBattle,
      rp: nextRp,
      shields: nextShields,
    };

    const parts: string[] = [];
    if (hitMilestone.shieldBonus > 0) parts.push(`🛡️ โล่ป้องกันแรงก์ +${hitMilestone.shieldBonus} ใบ`);
    if (hitMilestone.rpBonus > 0) parts.push(`+${hitMilestone.rpBonus} RP`);
    reward = {
      days: hitMilestone.days,
      rpBonus: hitMilestone.rpBonus,
      shieldBonus: hitMilestone.shieldBonus,
      message: `🔥 ฝึกทำข้อสอบผู้บริหารสถานศึกษาต่อเนื่องครบ ${hitMilestone.days} วันติด! รับรางวัล ${parts.join(" และ ")} ทันที`,
    };
  }

  const nextMilestone =
    STUDY_STREAK_MILESTONES.find((m) => m.days > nextStreak) || null;

  return {
    changed: true,
    streak: nextStreak,
    lastStreakDate: todayKey,
    studiedToday: true,
    milestonesClaimed,
    nextMilestone,
    nextStats,
    reward,
  };
}

export interface ProProfileLike {
  is_pro?: boolean | null;
  stats_json?: unknown;
}

export type ProCardTier = "jade" | "silver" | "gold";

export function getProExpiresAt(statsJson: unknown): string | null {
  if (!statsJson || typeof statsJson !== "object") return null;
  const raw = (statsJson as Record<string, unknown>).proExpiresAt;
  if (typeof raw !== "string" || !raw.trim()) return null;
  const ms = new Date(raw).getTime();
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

/**
 * Server-authoritative PRO entitlement check (Zero-Migration via stats_json.proExpiresAt).
 * - Returns true if is_pro === true AND (no proExpiresAt [legacy permanent] OR proExpiresAt > NOW).
 */
export function isProActive(profile: ProProfileLike | null | undefined): boolean {
  if (!profile || !profile.is_pro) return false;
  const exp = getProExpiresAt(profile.stats_json);
  if (!exp) return true;
  return new Date(exp).getTime() > Date.now();
}

/**
 * Remaining PRO days (rounded up), or null if not PRO / legacy permanent.
 */
export function getProDaysLeft(profile: ProProfileLike | null | undefined): number | null {
  if (!profile || !profile.is_pro) return null;
  const exp = getProExpiresAt(profile.stats_json);
  if (!exp) return null;
  const diffMs = new Date(exp).getTime() - Date.now();
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / 86_400_000);
}

/**
 * 3-Tier PRO Pass visual tier by remaining days:
 * - Jade: 1-30 days
 * - Silver: 31-90 days
 * - Gold: >90 days (or legacy permanent)
 */
export function getProCardTier(profile: ProProfileLike | null | undefined): ProCardTier | null {
  if (!isProActive(profile)) return null;
  const days = getProDaysLeft(profile);
  if (days === null || days > 90) return "gold";
  if (days > 30) return "silver";
  return "jade";
}

/**
 * Stacking rule for PRO day-packs:
 * - If currently active PRO with a future proExpiresAt, stack days onto existing proExpiresAt.
 * - Otherwise start from NOW().
 */
export function computeStackedProExpiry(
  existingProfile: ProProfileLike | null | undefined,
  addDays: number
): string {
  const now = Date.now();
  const existingExp = getProExpiresAt(existingProfile?.stats_json);
  const existingMs = existingExp ? new Date(existingExp).getTime() : 0;
  const baseMs =
    existingProfile?.is_pro && existingMs > now ? existingMs : now;
  return new Date(baseMs + addDays * 86_400_000).toISOString();
}

// Ephemeral process-scoped fallback only when running outside production without env set
let ephemeralDevSecret: string | null = null;

function getSigningKey(): Buffer {
  const seed =
    process.env.DIRECTORPRO_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LINE_LOGIN_CHANNEL_SECRET;

  if (!seed) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Missing DIRECTORPRO_QUOTA_SECRET (or server signing secret) in production environment"
      );
    }
    if (!ephemeralDevSecret) {
      ephemeralDevSecret = crypto.randomBytes(32).toString("hex");
      console.warn(
        "[directorpro/quotaCookie] DIRECTORPRO_QUOTA_SECRET not set — using ephemeral dev key."
      );
    }
    return crypto
      .createHash("sha256")
      .update(`directorpro-guest-quota-v1:${ephemeralDevSecret}`)
      .digest();
  }

  return crypto
    .createHash("sha256")
    .update(`directorpro-guest-quota-v1:${seed}`)
    .digest();
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSigningKey())
    .update(payloadB64)
    .digest("base64url");
}

function sanitizeIdList(arr: unknown, maxLen: number): number[] {
  if (!Array.isArray(arr)) return [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const item of arr) {
    const n = Number(item);
    if (Number.isInteger(n) && n > 0 && !seen.has(n)) {
      seen.add(n);
      out.push(n);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

export function readGuestQuotaCookie(req: NextRequest): GuestQuotaPayload {
  const today = getThaiDateKey();
  const empty: GuestQuotaPayload = {
    date: today,
    singleIds: [],
    trialMockIds: [],
    liveRoomMatches: 0,
  };

  const raw = req.cookies.get(GUEST_QUOTA_COOKIE_NAME)?.value;
  if (!raw || !raw.includes(".")) return empty;

  const dotIdx = raw.lastIndexOf(".");
  const payloadB64 = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return empty;

  let expectedSig: string;
  try {
    expectedSig = signPayload(payloadB64);
  } catch {
    return empty;
  }

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return empty;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<RawCookieData>;
    if (!decoded) return empty;
    const liveRoomMatches = Math.max(0, Math.min(10, Math.floor(Number(decoded.lr) || 0)));
    if (decoded.d !== today) {
      return {
        date: today,
        singleIds: [],
        trialMockIds: [],
        liveRoomMatches,
      };
    }
    return {
      date: today,
      singleIds: sanitizeIdList(decoded.s, 60),
      trialMockIds: sanitizeIdList(decoded.m, 40),
      liveRoomMatches,
    };
  } catch {
    return empty;
  }
}

export function writeGuestQuotaCookie(
  res: NextResponse,
  payload: GuestQuotaPayload,
  req?: NextRequest
): void {
  const compact: RawCookieData = {
    d: payload.date,
    s: sanitizeIdList(payload.singleIds, 60),
    m: sanitizeIdList(payload.trialMockIds, 40),
    lr: Math.max(0, Math.min(10, Math.floor(Number(payload.liveRoomMatches) || 0))),
  };
  const payloadB64 = Buffer.from(JSON.stringify(compact), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  const value = `${payloadB64}.${sig}`;

  const proto = req?.headers.get("x-forwarded-proto") || "";
  const isSecure =
    process.env.NODE_ENV === "production" ||
    proto === "https" ||
    Boolean(req?.url.startsWith("https://"));

  res.cookies.set(GUEST_QUOTA_COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function extractServerAnsweredToday(
  statsJson: unknown,
  today: string
): number[] {
  if (!statsJson || typeof statsJson !== "object") return [];
  const obj = statsJson as Record<string, unknown>;
  const entry = obj.answered_today;
  if (!entry || typeof entry !== "object") return [];
  const rec = entry as Record<string, unknown>;
  if (rec.date !== today) return [];
  return sanitizeIdList(rec.ids, 400);
}

export const STUDY_CORRECT_PER_TIME_BOOST = 5;
export const DEFAULT_STARTER_TIME_BOOSTS = 2;
export const MAX_TIME_BOOSTS_FREE = 5;
export const MAX_TIME_BOOSTS_PRO = 10;

export interface StudyTimeBoostReward {
  timeBoosts: number;
  maxTimeBoosts: number;
  studyProgress: number;
  targetProgress: number;
  earnedNow: boolean;
  capped: boolean;
}

export function getMaxTimeBoosts(isPro: boolean): number {
  return isPro ? MAX_TIME_BOOSTS_PRO : MAX_TIME_BOOSTS_FREE;
}

/**
 * Study-to-Earn Hourglass (+10s time boost) from accumulated correct answers in practice mode.
 */
export function applyStudyCorrectForTimeBoost(
  statsJson: unknown,
  isPro: boolean
): {
  nextStats: Record<string, unknown>;
  reward: StudyTimeBoostReward;
  changed: boolean;
} {
  const root: Record<string, unknown> =
    statsJson && typeof statsJson === "object"
      ? { ...(statsJson as Record<string, unknown>) }
      : {};
  const existingBattle: Record<string, unknown> =
    root.battle && typeof root.battle === "object"
      ? { ...(root.battle as Record<string, unknown>) }
      : {};

  const maxTimeBoosts = getMaxTimeBoosts(isPro);
  const currentBoosts =
    typeof existingBattle.timeBoosts === "number" &&
    Number.isFinite(existingBattle.timeBoosts)
      ? Math.max(0, Math.floor(existingBattle.timeBoosts))
      : DEFAULT_STARTER_TIME_BOOSTS;
  const currentProgress =
    typeof existingBattle.studyProgress === "number" &&
    Number.isFinite(existingBattle.studyProgress)
      ? Math.max(
          0,
          Math.min(
            STUDY_CORRECT_PER_TIME_BOOST - 1,
            Math.floor(existingBattle.studyProgress)
          )
        )
      : 0;

  if (currentBoosts >= maxTimeBoosts) {
    return {
      nextStats: root,
      reward: {
        timeBoosts: currentBoosts,
        maxTimeBoosts,
        studyProgress: currentProgress,
        targetProgress: STUDY_CORRECT_PER_TIME_BOOST,
        earnedNow: false,
        capped: true,
      },
      changed: false,
    };
  }

  let nextProgress = currentProgress + 1;
  let nextBoosts = currentBoosts;
  let earnedNow = false;
  if (nextProgress >= STUDY_CORRECT_PER_TIME_BOOST) {
    nextBoosts = Math.min(maxTimeBoosts, currentBoosts + 1);
    nextProgress = 0;
    earnedNow = true;
  }

  root.battle = {
    ...existingBattle,
    timeBoosts: nextBoosts,
    studyProgress: nextProgress,
  };

  return {
    nextStats: root,
    reward: {
      timeBoosts: nextBoosts,
      maxTimeBoosts,
      studyProgress: nextProgress,
      targetProgress: STUDY_CORRECT_PER_TIME_BOOST,
      earnedNow,
      capped: nextBoosts >= maxTimeBoosts,
    },
    changed: true,
  };
}
