import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const GUEST_QUOTA_COOKIE_NAME = "m4pro_gq";
export const GUEST_DAILY_SINGLE_LIMIT = 5;
export const FREE_DAILY_SINGLE_LIMIT = 15;
export const GUEST_DAILY_TRIAL_MOCK_LIMIT = 5;
export const GUEST_LIVE_ROOM_MAX_MATCHES = 1;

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
 * Current date key (YYYY-MM-DD) in Asia/Bangkok (UTC+7).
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
 * Backwards-compatible alias — now strictly Asia/Bangkok (UTC+7).
 */
export function getTodayDateStr(): string {
  return getThaiDateKey();
}

export interface ProProfileLike {
  is_pro?: boolean | null;
  stats_json?: unknown;
}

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
 * - Auto-downgrades seamlessly when expired without deleting user history/RP.
 */
export function isProActive(profile: ProProfileLike | null | undefined): boolean {
  if (!profile || !profile.is_pro) return false;
  const exp = getProExpiresAt(profile.stats_json);
  if (!exp) return true; // Legacy permanent PRO accounts without proExpiresAt remain active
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

function getSigningKey(): Buffer {
  const seed =
    process.env.M4PRO_QUOTA_SECRET ||
    process.env.KRURANK_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LINE_LOGIN_CHANNEL_SECRET ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "m4pro-local-dev";
  return crypto
    .createHash("sha256")
    .update(`m4pro-guest-quota-v1:${seed}`)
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

  const expectedSig = signPayload(payloadB64);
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
      // Daily question/mock counts reset on new Thai day; Guest 1-match Live Room trial persists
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
  return sanitizeIdList(rec.ids, 300);
}
