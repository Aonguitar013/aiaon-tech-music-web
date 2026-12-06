import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  getQuestionById,
  isCoreQuestion,
  type KruAiExplanation,
} from "@/data/krurank/questions";
import {
  extractUnlockedMajors,
  getMajorSpecByCategory,
  getMajorSpecByKey,
  isMajorFreeTrialQuestion,
  type MajorAddonKey,
} from "@/data/krurank/majors";

export const runtime = "nodejs";

// --- IN-MEMORY RATE LIMITER & GUEST DAILY GUARD (Anti-Scraping) ---
const SINGLE_WINDOW_MS = 60_000; // 1 minute
const SINGLE_MAX_PER_MIN = 25; // Max 25 single answer checks / minute / key
const MOCK_WINDOW_MS = 5 * 60_000; // 5 minutes
const MOCK_MAX_PER_WINDOW = 6; // Max 6 mock exam submissions / 5 min
const GUEST_DAILY_UNIQUE_LIMIT = 20; // 15 daily free + 5 free mini mock

interface RateBucket {
  timestamps: number[];
}

interface GuestDailyBucket {
  date: string;
  questionIds: Set<number>;
}

const singleRateMap = new Map<string, RateBucket>();
const mockRateMap = new Map<string, RateBucket>();
const guestDailyMap = new Map<string, GuestDailyBucket>();

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown-ip";
}

function checkRateLimit(
  store: Map<string, RateBucket>,
  key: string,
  windowMs: number,
  maxRequests: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = store.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    store.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);

  // Prevent unbounded map growth
  if (store.size > 5000) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }

  return { allowed: true, retryAfterSec: 0 };
}

function checkAndTrackGuestDaily(
  ip: string,
  questionId: number
): { allowed: boolean; remaining: number } {
  const today = new Date().toISOString().slice(0, 10);
  let bucket = guestDailyMap.get(ip);
  if (!bucket || bucket.date !== today) {
    bucket = { date: today, questionIds: new Set<number>() };
    guestDailyMap.set(ip, bucket);
  }

  if (bucket.questionIds.has(questionId)) {
    return {
      allowed: true,
      remaining: Math.max(0, GUEST_DAILY_UNIQUE_LIMIT - bucket.questionIds.size),
    };
  }

  if (bucket.questionIds.size >= GUEST_DAILY_UNIQUE_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  bucket.questionIds.add(questionId);

  if (guestDailyMap.size > 5000) {
    const firstKey = guestDailyMap.keys().next().value;
    if (firstKey) guestDailyMap.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, GUEST_DAILY_UNIQUE_LIMIT - bucket.questionIds.size),
  };
}

interface SingleCheckBody {
  mode?: "single";
  questionId?: number;
  selectedIndex?: number;
  isReview?: boolean;
}

interface MockAnswerItem {
  questionId: number;
  selectedIndex: number | null;
}

interface MockCheckBody {
  mode: "mock";
  isTrial?: boolean;
  majorKey?: string;
  answers?: MockAnswerItem[];
}

type CheckAnswerRequest = SingleCheckBody | MockCheckBody;

interface ProfileEntitlement {
  is_pro: boolean;
  credits: number;
  daily_quota_date: string | null;
  daily_quota_left: number;
  stats_json?: unknown;
}

async function getUserEntitlement() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        user: null,
        profile: null as ProfileEntitlement | null,
        unlockedMajors: [] as MajorAddonKey[],
      };
    }

    const { data: profile } = await supabase
      .from("krurank_profiles")
      .select("is_pro, credits, daily_quota_date, daily_quota_left, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<ProfileEntitlement>();

    return {
      user,
      profile: profile || null,
      unlockedMajors: extractUnlockedMajors(profile?.stats_json),
    };
  } catch {
    return {
      user: null,
      profile: null as ProfileEntitlement | null,
      unlockedMajors: [] as MajorAddonKey[],
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as CheckAnswerRequest | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลคำขอไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const { user, profile, unlockedMajors } = await getUserEntitlement();
    const rateKey = user ? `u:${user.id}` : `ip:${ip}`;
    const isPro = Boolean(profile?.is_pro);

    // =====================================================
    // MODE A: BATCH MOCK EXAM GRADING (Mini Mock / Full PRO)
    // =====================================================
    if (body.mode === "mock") {
      const rl = checkRateLimit(
        mockRateMap,
        rateKey,
        MOCK_WINDOW_MS,
        MOCK_MAX_PER_WINDOW
      );
      if (!rl.allowed) {
        return NextResponse.json(
          {
            ok: false,
            code: "RATE_LIMITED",
            error: `ส่งข้อสอบถี่เกินไป กรุณารอสักครู่ (${rl.retryAfterSec} วินาที) ครับ`,
          },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
        );
      }

      const isTrial = Boolean(body.isTrial);
      const requestedMajorKey =
        typeof body.majorKey === "string" && body.majorKey.trim()
          ? body.majorKey.trim()
          : "";
      const majorSpec = requestedMajorKey
        ? getMajorSpecByKey(requestedMajorKey)
        : undefined;
      const rawAnswers = Array.isArray(body.answers) ? body.answers : [];

      if (rawAnswers.length === 0) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบรายการคำตอบสำหรับตรวจข้อสอบจำลอง" },
          { status: 400 }
        );
      }

      if (majorSpec) {
        if (!unlockedMajors.includes(majorSpec.key)) {
          return NextResponse.json(
            {
              ok: false,
              code: "MAJOR_LOCKED",
              majorKey: majorSpec.key,
              error: `กรุณาปลดล็อก${majorSpec.label}ก่อนส่งข้อสอบจำลองวิชาเอกครับ`,
            },
            { status: 403 }
          );
        }
      } else if (isTrial) {
        if (rawAnswers.length > 5) {
          return NextResponse.json(
            { ok: false, error: "โหมดทดลอง Mini Mock รองรับสูงสุด 5 ข้อครับ" },
            { status: 400 }
          );
        }
      } else if (!isPro) {
        return NextResponse.json(
          {
            ok: false,
            code: "PRO_REQUIRED",
            error: "ห้องสอบจำลองเต็มรูปแบบสงวนสิทธิ์สำหรับสมาชิก KruRank PRO ครับ",
          },
          { status: 403 }
        );
      }

      // Deduplicate and cap at 220 core questions
      const seen = new Set<number>();
      const validItems: Array<{
        questionId: number;
        selectedIndex: number | null;
      }> = [];
      for (const item of rawAnswers.slice(0, 220)) {
        const qId = Number(item?.questionId);
        if (!Number.isInteger(qId) || seen.has(qId)) continue;
        seen.add(qId);
        const sel =
          item?.selectedIndex === null || item?.selectedIndex === undefined
            ? null
            : Number(item.selectedIndex);
        validItems.push({
          questionId: qId,
          selectedIndex:
            sel !== null && Number.isInteger(sel) && sel >= 0 && sel <= 3
              ? sel
              : null,
        });
      }

      let correct = 0;
      let unanswered = 0;
      const byCat: Record<string, { ok: number; n: number }> = {};
      const wrong: Array<{
        questionId: number;
        picked: number | null;
        answerIndex: number;
        legalRef: string;
        aiExplanation: KruAiExplanation;
      }> = [];

      for (const item of validItems) {
        const q = getQuestionById(item.questionId);
        if (!q) continue;
        if (majorSpec) {
          if (q.category !== majorSpec.categoryName) continue;
        } else if (!isCoreQuestion(q)) {
          continue;
        }

        if (item.selectedIndex === null) unanswered++;
        const isCorrect = item.selectedIndex === q.answerIndex;
        if (isCorrect) {
          correct++;
        } else {
          wrong.push({
            questionId: q.id,
            picked: item.selectedIndex,
            answerIndex: q.answerIndex,
            legalRef: q.legalRef,
            aiExplanation: q.aiExplanation,
          });
        }

        if (!byCat[q.category]) byCat[q.category] = { ok: 0, n: 0 };
        byCat[q.category].n += 1;
        if (isCorrect) byCat[q.category].ok += 1;
      }

      const total = Object.values(byCat).reduce((sum, s) => sum + s.n, 0);
      const pct = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;

      return NextResponse.json(
        {
          ok: true,
          mode: "mock",
          total,
          correct,
          unanswered,
          pct,
          byCat,
          wrong,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // MODE B: SINGLE QUESTION ANSWER CHECK
    // =====================================================
    const rl = checkRateLimit(
      singleRateMap,
      rateKey,
      SINGLE_WINDOW_MS,
      SINGLE_MAX_PER_MIN
    );
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "RATE_LIMITED",
          error: `ระบบตรวจจับการส่งคำตอบถี่เกินปกติ กรุณารอ ${rl.retryAfterSec} วินาทีแล้วลองใหม่ครับ`,
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const questionId = Number(body.questionId);
    const selectedIndex = Number(body.selectedIndex);
    const isReview = Boolean(body.isReview);

    if (
      !Number.isInteger(questionId) ||
      !Number.isInteger(selectedIndex) ||
      selectedIndex < 0 ||
      selectedIndex > 3
    ) {
      return NextResponse.json(
        { ok: false, error: "รหัสข้อสอบหรือตัวเลือกไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const q = getQuestionById(questionId);
    if (!q) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบข้อสอบที่ระบุในระบบ" },
        { status: 404 }
      );
    }

    const qMajorSpec = isCoreQuestion(q) ? undefined : getMajorSpecByCategory(q.category);
    const isMajorQuestion = Boolean(qMajorSpec);
    if (!isCoreQuestion(q) && !qMajorSpec) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบข้อสอบที่ระบุในคลังหลัก" },
        { status: 404 }
      );
    }

    const hasUnlockedThisMajor = Boolean(
      qMajorSpec && unlockedMajors.includes(qMajorSpec.key)
    );
    const isFreeMajorTrial = isMajorQuestion && isMajorFreeTrialQuestion(q);

    if (isMajorQuestion && !hasUnlockedThisMajor && !isFreeMajorTrial) {
      return NextResponse.json(
        {
          ok: false,
          code: "MAJOR_LOCKED",
          majorKey: qMajorSpec?.key,
          error: `ปลดล็อก${qMajorSpec?.label || "วิชาเอกนี้"}เพื่อทำข้อสอบต่อไม่อั้นครับ`,
        },
        { status: 403 }
      );
    }

    // Server-side Free/PRO Quota Guard (bypassed if PRO or if user unlocked this major)
    if (!isPro && !hasUnlockedThisMajor) {
      if (user && profile) {
        const today = new Date().toISOString().slice(0, 10);
        const serverQuotaLeft =
          profile.daily_quota_date === today ? profile.daily_quota_left : 15;
        const serverCredits = profile.credits ?? 0;

        if (!isReview && serverQuotaLeft <= 0 && serverCredits <= 0) {
          return NextResponse.json(
            {
              ok: false,
              code: "QUOTA_EXCEEDED",
              error:
                "ใช้สิทธิ์ซ้อมฟรี 15 ข้อวันนี้ครบแล้ว เติมเครดิต 59 ฿ หรืออัปเกรด PRO เพื่อซ้อมต่อไม่อั้นครับ",
            },
            { status: 403 }
          );
        }
      } else {
        // Unauthenticated guest: enforce per-IP daily unique question cap to prevent scraping
        const guestCheck = checkAndTrackGuestDaily(ip, questionId);
        if (!guestCheck.allowed) {
          return NextResponse.json(
            {
              ok: false,
              code: "QUOTA_EXCEEDED",
              error:
                "สิทธิ์ทดลองซ้อมฟรีวันนี้ครบแล้ว กรุณาเข้าสู่ระบบ Google หรืออัปเกรด KruRank PRO เพื่อซ้อมต่อไม่อั้นครับ",
            },
            { status: 403 }
          );
        }
      }
    }

    const isCorrect = selectedIndex === q.answerIndex;

    return NextResponse.json(
      {
        ok: true,
        questionId: q.id,
        isCorrect,
        answerIndex: q.answerIndex,
        legalRef: q.legalRef,
        aiExplanation: q.aiExplanation,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (err) {
    console.error("[KruRank Check-Answer API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในการตรวจคำตอบ" },
      { status: 500 }
    );
  }
}
