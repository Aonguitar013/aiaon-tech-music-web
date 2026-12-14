import { NextRequest, NextResponse } from "next/server";

/**
 * Shared Zero-Dependency Sliding-Window Rate Limiter for AiAon Exam Arenas (10 Arenas)
 * Anti-Scraping Guard for `/api/<slug>/questions` and `/api/<slug>/check-answer`
 *
 * Design Goals:
 * - Zero external dependencies (pure Node.js / TypeScript, sub-millisecond overhead)
 * - Dual-window Sliding Window support (e.g. 40 req/1m + 250 req/10m for check-answer)
 * - Vercel-ready IP extraction (x-forwarded-for -> x-real-ip -> cf-connecting-ip)
 * - Safe for real users & PRO members (keyed by verified userId when logged in, IP for guests)
 * - Bounded memory with periodic expired-bucket sweep + hard entry cap (zero memory leak)
 */

export type ArenaSlug =
  | "krurank"
  | "gorporpro"
  | "m1pro"
  | "m4pro"
  | "policepro"
  | "sobtongtin"
  | "omsinpro"
  | "icpro"
  | "directorpro"
  | "tgatpro"
  | "kurupro";

export type ArenaRateEndpoint = "questions" | "check-answer" | "check-answer-mock";

export interface SlidingWindowRule {
  readonly name: string;
  readonly windowMs: number;
  readonly maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
  resetAtSec: number;
  violatedWindow?: string;
}

export const ARENA_RATE_LIMITS = {
  questions: [
    { name: "1m", windowMs: 60_000, maxRequests: 20 },
  ] as readonly SlidingWindowRule[],
  checkAnswerSingle: [
    { name: "1m", windowMs: 60_000, maxRequests: 40 },
    { name: "10m", windowMs: 10 * 60_000, maxRequests: 250 },
  ] as readonly SlidingWindowRule[],
  checkAnswerMock: [
    { name: "5m", windowMs: 5 * 60_000, maxRequests: 6 },
  ] as readonly SlidingWindowRule[],
} as const;

export const ARENA_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Content-Type-Options": "nosniff",
} as const;

interface RateBucket {
  timestamps: number[];
  lastSeen: number;
}

interface GlobalRateLimitState {
  buckets: Map<string, RateBucket>;
  lastSweepAt: number;
}

const MAX_BUCKETS = 10_000;
const SWEEP_INTERVAL_MS = 60_000;
const MAX_TRACKED_WINDOW_MS = 10 * 60_000;

const globalForRateLimit = globalThis as typeof globalThis & {
  __aiaonArenaRateLimitState?: GlobalRateLimitState;
};

function getStoreState(): GlobalRateLimitState {
  if (!globalForRateLimit.__aiaonArenaRateLimitState) {
    globalForRateLimit.__aiaonArenaRateLimitState = {
      buckets: new Map<string, RateBucket>(),
      lastSweepAt: Date.now(),
    };
  }
  return globalForRateLimit.__aiaonArenaRateLimitState;
}

function sweepExpiredBuckets(state: GlobalRateLimitState, now: number): void {
  const needsSweep =
    now - state.lastSweepAt >= SWEEP_INTERVAL_MS || state.buckets.size > MAX_BUCKETS;
  if (!needsSweep) return;

  state.lastSweepAt = now;
  for (const [key, bucket] of state.buckets) {
    if (now - bucket.lastSeen > MAX_TRACKED_WINDOW_MS) {
      state.buckets.delete(key);
    }
  }

  // Hard cap FIFO eviction if still over limit under heavy botnet/DDoS traffic
  while (state.buckets.size > MAX_BUCKETS) {
    const oldestKey = state.buckets.keys().next().value;
    if (!oldestKey) break;
    state.buckets.delete(oldestKey);
  }
}

/**
 * Extract real client IP on Vercel / Reverse Proxy environments.
 */
export function getArenaClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  return "unknown-ip";
}

/**
 * Build a tamper-resistant rate-limit subject key.
 * - Authenticated users (verified via Supabase): keyed by `u:<userId>` so users behind shared school/office Wi-Fi NAT do not collide.
 * - Guests: keyed strictly by `ip:<ip>` (never trust unverified cookie strings to loosen IP limits).
 */
export function getArenaRateKey(
  req: NextRequest,
  userId?: string | null
): string {
  if (userId && userId.trim()) {
    return `u:${userId.trim()}`;
  }
  return `ip:${getArenaClientIp(req)}`;
}

/**
 * Core atomic multi-window sliding-window evaluator.
 * If ANY rule is exceeded, the request is rejected without recording a hit in any window.
 */
export function consumeSlidingWindows(
  namespace: string,
  subjectKey: string,
  rules: readonly SlidingWindowRule[],
  now: number = Date.now()
): RateLimitResult {
  const state = getStoreState();
  sweepExpiredBuckets(state, now);

  // Phase 1: Prune and check all windows atomically before mutating
  const evaluated = rules.map((rule) => {
    const bucketKey = `${namespace}:${rule.name}:${subjectKey}`;
    const existing = state.buckets.get(bucketKey);
    const activeTimestamps = existing
      ? existing.timestamps.filter((t) => now - t < rule.windowMs)
      : [];
    return { rule, bucketKey, activeTimestamps };
  });

  let violated: {
    rule: SlidingWindowRule;
    retryAfterSec: number;
    resetAtSec: number;
  } | null = null;

  for (const item of evaluated) {
    if (item.activeTimestamps.length >= item.rule.maxRequests) {
      const oldest = item.activeTimestamps[0] ?? now;
      const retryAfterMs = Math.max(1000, item.rule.windowMs - (now - oldest));
      const retryAfterSec = Math.max(1, Math.ceil(retryAfterMs / 1000));
      const resetAtSec = Math.ceil((oldest + item.rule.windowMs) / 1000);

      if (!violated || retryAfterSec > violated.retryAfterSec) {
        violated = { rule: item.rule, retryAfterSec, resetAtSec };
      }
    }
  }

  if (violated) {
    // Persist pruned timestamps to keep memory fresh
    for (const item of evaluated) {
      if (item.activeTimestamps.length > 0) {
        state.buckets.set(item.bucketKey, {
          timestamps: item.activeTimestamps,
          lastSeen: now,
        });
      } else {
        state.buckets.delete(item.bucketKey);
      }
    }

    return {
      allowed: false,
      limit: violated.rule.maxRequests,
      remaining: 0,
      retryAfterSec: violated.retryAfterSec,
      resetAtSec: violated.resetAtSec,
      violatedWindow: violated.rule.name,
    };
  }

  // Phase 2: All windows passed -> record hit across all windows
  let minRemaining = Number.POSITIVE_INFINITY;
  let tightestLimit = rules[0]?.maxRequests ?? 0;
  let tightestResetAtSec = Math.ceil((now + (rules[0]?.windowMs ?? 60_000)) / 1000);

  for (const item of evaluated) {
    item.activeTimestamps.push(now);
    state.buckets.set(item.bucketKey, {
      timestamps: item.activeTimestamps,
      lastSeen: now,
    });

    const rem = Math.max(0, item.rule.maxRequests - item.activeTimestamps.length);
    const oldest = item.activeTimestamps[0] ?? now;
    const resetAtSec = Math.ceil((oldest + item.rule.windowMs) / 1000);

    if (rem < minRemaining) {
      minRemaining = rem;
      tightestLimit = item.rule.maxRequests;
      tightestResetAtSec = resetAtSec;
    }
  }

  return {
    allowed: true,
    limit: tightestLimit,
    remaining: Number.isFinite(minRemaining) ? minRemaining : 0,
    retryAfterSec: 0,
    resetAtSec: tightestResetAtSec,
  };
}

/**
 * Check rate limit for `/api/<slug>/questions` (20 req / 1 min per IP).
 */
export function checkArenaQuestionsRateLimit(
  req: NextRequest,
  arena: ArenaSlug,
  now?: number
): RateLimitResult {
  const subjectKey = `ip:${getArenaClientIp(req)}`;
  return consumeSlidingWindows(
    `${arena}:questions`,
    subjectKey,
    ARENA_RATE_LIMITS.questions,
    now
  );
}

/**
 * Check rate limit for `/api/<slug>/check-answer`:
 * - `mode: "single"` (default): 40 req / 1 min AND 250 req / 10 min per User/IP
 * - `mode: "mock"`: 6 req / 5 min per User/IP
 */
export function checkArenaAnswerRateLimit(
  req: NextRequest,
  arena: ArenaSlug,
  options?: {
    userId?: string | null;
    mode?: "single" | "mock";
    now?: number;
  }
): RateLimitResult {
  const mode = options?.mode ?? "single";
  const subjectKey = getArenaRateKey(req, options?.userId);
  const endpoint: ArenaRateEndpoint =
    mode === "mock" ? "check-answer-mock" : "check-answer";
  const rules =
    mode === "mock"
      ? ARENA_RATE_LIMITS.checkAnswerMock
      : ARENA_RATE_LIMITS.checkAnswerSingle;

  return consumeSlidingWindows(
    `${arena}:${endpoint}`,
    subjectKey,
    rules,
    options?.now
  );
}

/**
 * Standard rate-limit HTTP headers for both allowed and rejected responses.
 */
export function buildRateLimitHeaders(
  result: RateLimitResult
): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAtSec),
  };
  if (!result.allowed && result.retryAfterSec > 0) {
    headers["Retry-After"] = String(result.retryAfterSec);
  }
  return headers;
}

/**
 * Build a polite Thai HTTP 429 JSON response with Retry-After, X-RateLimit-Remaining, and no-store headers.
 */
export function createRateLimitResponse(
  result: RateLimitResult,
  context: ArenaRateEndpoint = "check-answer",
  extraHeaders?: Record<string, string>
): NextResponse {
  const message =
    context === "questions"
      ? `คุณโหลดคลังข้อสอบถี่เกินกว่าปกติ กรุณารอ ${result.retryAfterSec} วินาทีแล้วลองใหม่อีกครั้งครับ`
      : context === "check-answer-mock"
        ? `ส่งตรวจข้อสอบจำลองถี่เกินไป กรุณารอ ${result.retryAfterSec} วินาทีแล้วลองใหม่อีกครั้งครับ`
        : `ระบบตรวจจับการส่งคำตอบถี่เกินปกติ กรุณารอ ${result.retryAfterSec} วินาทีแล้วลองใหม่อีกครั้งครับ`;

  return NextResponse.json(
    {
      ok: false,
      code: "RATE_LIMITED",
      error: message,
      retryAfterSec: result.retryAfterSec,
    },
    {
      status: 429,
      headers: {
        ...ARENA_NO_STORE_HEADERS,
        ...(extraHeaders || {}),
        ...buildRateLimitHeaders(result),
      },
    }
  );
}

/**
 * Clear all in-memory rate-limit buckets (for unit/smoke tests only).
 */
export function resetArenaRateLimitStore(): void {
  const state = getStoreState();
  state.buckets.clear();
  state.lastSweepAt = Date.now();
}
