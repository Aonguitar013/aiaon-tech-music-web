import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const GUEST_QUOTA_COOKIE_NAME = "policepro_gq";
export const GUEST_DAILY_SINGLE_LIMIT = 15;
export const GUEST_DAILY_TRIAL_MOCK_LIMIT = 10;

export interface GuestQuotaPayload {
  date: string;
  singleIds: number[];
  trialMockIds: number[];
}

interface RawCookieData {
  d: string;
  s: number[];
  m: number[];
}

export function getTodayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getSigningKey(): Buffer {
  const seed =
    process.env.POLICEPRO_QUOTA_SECRET ||
    process.env.KRURANK_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LINE_LOGIN_CHANNEL_SECRET ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "policepro-local-dev";
  return crypto
    .createHash("sha256")
    .update(`policepro-guest-quota-v1:${seed}`)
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
  const today = getTodayDateStr();
  const empty: GuestQuotaPayload = { date: today, singleIds: [], trialMockIds: [] };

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
    if (!decoded || decoded.d !== today) {
      return empty;
    }
    return {
      date: today,
      singleIds: sanitizeIdList(decoded.s, 60),
      trialMockIds: sanitizeIdList(decoded.m, 40),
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
    maxAge: 60 * 60 * 36,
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
