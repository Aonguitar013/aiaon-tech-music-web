import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getGorPorProAdminWriter } from "@/utils/gorporpro/adminClient";
import {
  getQuestionById,
  isCoreQuestion,
  type KruAiExplanation,
} from "@/data/gorporpro/questions";
import {
  extractUnlockedMajors,
  getMajorSpecByCategory,
  getMajorSpecByKey,
  isMajorFreeTrialQuestion,
  type MajorAddonKey,
} from "@/data/gorporpro/majors";
import {
  GUEST_DAILY_SINGLE_LIMIT,
  GUEST_DAILY_TRIAL_MOCK_LIMIT,
  applyDailyStudyStreak,
  applyStudyCorrectForTimeBoost,
  extractServerAnsweredToday,
  getThaiDateKey,
  isProActive,
  readGuestQuotaCookie,
  writeGuestQuotaCookie,
  type StudyTimeBoostReward,
} from "@/utils/gorporpro/quotaCookie";

export const runtime = "nodejs";

// --- IN-MEMORY RATE LIMITER & DAILY GUARD (Layered with Signed HttpOnly Cookie + Supabase) ---
const SINGLE_WINDOW_MS = 60_000; // 1 minute
const SINGLE_MAX_PER_MIN = 25; // Max 25 single answer checks / minute / key
const MOCK_WINDOW_MS = 5 * 60_000; // 5 minutes
const MOCK_MAX_PER_WINDOW = 6; // Max 6 mock exam submissions / 5 min

interface RateBucket {
  timestamps: number[];
}

interface DailyIdBucket {
  date: string;
  questionIds: Set<number>;
}

const singleRateMap = new Map<string, RateBucket>();
const mockRateMap = new Map<string, RateBucket>();
const guestDailyMap = new Map<string, DailyIdBucket>();
const trialMockDailyMap = new Map<string, DailyIdBucket>();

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

function getOrCreateDailyBucket(
  store: Map<string, DailyIdBucket>,
  key: string,
  today: string
): DailyIdBucket {
  let bucket = store.get(key);
  if (!bucket || bucket.date !== today) {
    bucket = { date: today, questionIds: new Set<number>() };
    store.set(key, bucket);
  }
  if (store.size > 5000) {
    const firstKey = store.keys().next().value;
    if (firstKey && firstKey !== key) store.delete(firstKey);
  }
  return bucket;
}

function checkAndTrackGuestSingle(
  ip: string,
  cookieSingleIds: number[],
  questionId: number,
  today: string
): {
  allowed: boolean;
  isReview: boolean;
  remaining: number;
  nextSingleIds: number[];
} {
  const bucket = getOrCreateDailyBucket(guestDailyMap, ip, today);
  const merged = new Set<number>(cookieSingleIds);
  for (const id of bucket.questionIds) merged.add(id);

  if (merged.has(questionId)) {
    const nextSingleIds = Array.from(merged);
    return {
      allowed: true,
      isReview: true,
      remaining: Math.max(0, GUEST_DAILY_SINGLE_LIMIT - nextSingleIds.length),
      nextSingleIds,
    };
  }

  if (merged.size >= GUEST_DAILY_SINGLE_LIMIT) {
    return {
      allowed: false,
      isReview: false,
      remaining: 0,
      nextSingleIds: Array.from(merged),
    };
  }

  merged.add(questionId);
  bucket.questionIds.add(questionId);
  const nextSingleIds = Array.from(merged);

  return {
    allowed: true,
    isReview: false,
    remaining: Math.max(0, GUEST_DAILY_SINGLE_LIMIT - nextSingleIds.length),
    nextSingleIds,
  };
}

function checkAndTrackTrialMock(
  key: string,
  cookieTrialIds: number[],
  questionIds: number[],
  today: string,
  dailyLimit: number
): { allowed: boolean; nextTrialIds: number[] } {
  const bucket = getOrCreateDailyBucket(trialMockDailyMap, key, today);
  const merged = new Set<number>(cookieTrialIds);
  for (const id of bucket.questionIds) merged.add(id);

  let newCount = 0;
  for (const id of questionIds) {
    if (!merged.has(id)) newCount++;
  }

  if (merged.size + newCount > dailyLimit) {
    return { allowed: false, nextTrialIds: Array.from(merged) };
  }

  for (const id of questionIds) {
    merged.add(id);
    bucket.questionIds.add(id);
  }
  return { allowed: true, nextTrialIds: Array.from(merged) };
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
        supabase,
        user: null,
        profile: null as ProfileEntitlement | null,
        unlockedMajors: [] as MajorAddonKey[],
      };
    }

    const { data: profile } = await supabase
      .from("gorporpro_profiles")
      .select("is_pro, credits, daily_quota_date, daily_quota_left, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<ProfileEntitlement>();

    return {
      supabase,
      user,
      profile: profile || null,
      unlockedMajors: extractUnlockedMajors(profile?.stats_json),
    };
  } catch {
    return {
      supabase: null,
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

    const today = getThaiDateKey();
    const ip = getClientIp(req);
    const { supabase, user, profile, unlockedMajors } = await getUserEntitlement();
    const rateKey = user ? `u:${user.id}` : `ip:${ip}`;
    const isPro = isProActive(profile);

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
            error: "ห้องสอบจำลองเต็มรูปแบบสงวนสิทธิ์สำหรับสมาชิก GorPorPro PRO ครับ",
          },
          { status: 403 }
        );
      }

      // Deduplicate and cap at 550 core/major questions
      const seen = new Set<number>();
      const validItems: Array<{
        questionId: number;
        selectedIndex: number | null;
      }> = [];
      for (const item of rawAnswers.slice(0, 550)) {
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

      // Prevent scraping core bank via repeated isTrial Mini Mock submissions
      let guestCookieForTrial: ReturnType<typeof readGuestQuotaCookie> | null = null;
      let nextGuestTrialIds: number[] | null = null;
      if (!majorSpec && isTrial && !isPro) {
        const requestedCoreIds = validItems
          .map((item) => getQuestionById(item.questionId))
          .filter((q): q is NonNullable<typeof q> => Boolean(q && isCoreQuestion(q)))
          .map((q) => q.id);
        guestCookieForTrial = user ? null : readGuestQuotaCookie(req);
        const trialLimit = user ? 15 : GUEST_DAILY_TRIAL_MOCK_LIMIT;
        const trialCheck = checkAndTrackTrialMock(
          rateKey,
          guestCookieForTrial ? guestCookieForTrial.trialMockIds : [],
          requestedCoreIds,
          today,
          trialLimit
        );
        if (!trialCheck.allowed) {
          return NextResponse.json(
            {
              ok: false,
              code: "QUOTA_EXCEEDED",
              error:
                "สิทธิ์ทดลอง Mini Mock ฟรีวันนี้ครบแล้ว กรุณาอัปเกรด GorPorPro PRO เพื่อเข้าห้องสอบจำลองไม่อั้นครับ",
            },
            { status: 403 }
          );
        }
        nextGuestTrialIds = trialCheck.nextTrialIds;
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

      const mockRes = NextResponse.json(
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
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );

      if (!user && guestCookieForTrial && nextGuestTrialIds) {
        writeGuestQuotaCookie(
          mockRes,
          {
            date: today,
            singleIds: guestCookieForTrial.singleIds,
            trialMockIds: nextGuestTrialIds,
            liveRoomMatches: guestCookieForTrial.liveRoomMatches,
          },
          req
        );
      }

      return mockRes;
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

    // Server-side Free/PRO Quota Guard + Daily Study Streak + Study-to-Earn Hourglass
    let guestCookieToSet: {
      date: string;
      singleIds: number[];
      trialMockIds: number[];
      liveRoomMatches: number;
    } | null = null;
    let quotaInfo = {
      left: 15,
      credits: Math.max(0, Math.floor(profile?.credits ?? 0)),
      isPro,
      isGuest: !user,
      isReview: false,
    };
    let streakUpdate: {
      streak: number;
      changed: boolean;
      studiedToday: boolean;
      milestonesClaimed: number[];
      nextMilestone: { days: number; rpBonus: number; shieldBonus: number; label: string } | null;
      reward: { days: number; rpBonus: number; shieldBonus: number; message: string } | null;
    } | null = null;

    const isCorrect = selectedIndex === q.answerIndex;
    let studyReward: StudyTimeBoostReward | null = null;

    if (!isPro && !hasUnlockedThisMajor) {
      if (user) {
        const answeredTodayIds = extractServerAnsweredToday(
          profile?.stats_json,
          today
        );
        const isServerReview = answeredTodayIds.includes(questionId);
        const currentQuotaLeft =
          profile && profile.daily_quota_date === today
            ? Math.max(0, Math.min(15, Math.floor(profile.daily_quota_left)))
            : 15;
        const currentCredits = Math.max(0, Math.floor(profile?.credits ?? 0));

        if (!isServerReview && currentQuotaLeft <= 0 && currentCredits <= 0) {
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

        let nextQuotaLeft = currentQuotaLeft;
        let nextCredits = currentCredits;
        if (!isServerReview) {
          if (currentQuotaLeft > 0) {
            nextQuotaLeft = currentQuotaLeft - 1;
          } else {
            nextQuotaLeft = 0;
            nextCredits = Math.max(0, currentCredits - 1);
          }

          if (supabase) {
            const existingStats =
              profile?.stats_json && typeof profile.stats_json === "object"
                ? (profile.stats_json as Record<string, unknown>)
                : {};
            const nextAnsweredIds = [...answeredTodayIds, questionId].slice(-600);
            const streakRes = applyDailyStudyStreak(existingStats, today);
            streakUpdate = {
              streak: streakRes.streak,
              changed: streakRes.changed,
              studiedToday: streakRes.studiedToday,
              milestonesClaimed: streakRes.milestonesClaimed,
              nextMilestone: streakRes.nextMilestone,
              reward: streakRes.reward,
            };
            let mergedStats: Record<string, unknown> = streakRes.nextStats;
            if (isCorrect) {
              const tbRes = applyStudyCorrectForTimeBoost(mergedStats, false);
              mergedStats = tbRes.nextStats;
              studyReward = tbRes.reward;
            }
            const updatedStats = {
              ...mergedStats,
              answered_today: { date: today, ids: nextAnsweredIds },
            };

            const dbWriter = getGorPorProAdminWriter(supabase);
            if (profile) {
              const { error: updErr } = await dbWriter
                .from("gorporpro_profiles")
                .update({
                  daily_quota_date: today,
                  daily_quota_left: nextQuotaLeft,
                  credits: nextCredits,
                  stats_json: updatedStats,
                  updated_at: new Date().toISOString(),
                })
                .eq("user_id", user.id);
              if (updErr) {
                console.error(
                  "[GorPorPro Check-Answer] Quota update failed:",
                  updErr.message
                );
              }
            } else {
              const { error: upsertErr } = await dbWriter
                .from("gorporpro_profiles")
                .upsert(
                  {
                    user_id: user.id,
                    display_name:
                      (user.user_metadata?.full_name as string | undefined) ||
                      (user.user_metadata?.name as string | undefined) ||
                      "ผู้เตรียมสอบ ก.พ.",
                    daily_quota_date: today,
                    daily_quota_left: nextQuotaLeft,
                    credits: nextCredits,
                    stats_json: updatedStats,
                    updated_at: new Date().toISOString(),
                  },
                  { onConflict: "user_id" }
                );
              if (upsertErr) {
                console.error(
                  "[GorPorPro Check-Answer] Profile quota upsert failed:",
                  upsertErr.message
                );
              }
            }
          }
        }

        quotaInfo = {
          left: nextQuotaLeft,
          credits: nextCredits,
          isPro: false,
          isGuest: false,
          isReview: isServerReview,
        };
      } else {
        // Unauthenticated guest: enforce BOTH signed HttpOnly cookie + per-IP daily unique cap (15/day)
        const guestCookie = readGuestQuotaCookie(req);
        const guestCheck = checkAndTrackGuestSingle(
          ip,
          guestCookie.singleIds,
          questionId,
          today
        );
        if (!guestCheck.allowed) {
          const deniedRes = NextResponse.json(
            {
              ok: false,
              code: "QUOTA_EXCEEDED",
              error:
                "สิทธิ์ทดลองซ้อมฟรี 15 ข้อวันนี้ครบแล้ว กรุณาเข้าสู่ระบบ LINE หรือ Google หรืออัปเกรด GorPorPro PRO เพื่อซ้อมต่อไม่อั้นครับ",
            },
            { status: 403 }
          );
          writeGuestQuotaCookie(
            deniedRes,
            {
              date: today,
              singleIds: guestCheck.nextSingleIds,
              trialMockIds: guestCookie.trialMockIds,
              liveRoomMatches: guestCookie.liveRoomMatches,
            },
            req
          );
          return deniedRes;
        }

        guestCookieToSet = {
          date: today,
          singleIds: guestCheck.nextSingleIds,
          trialMockIds: guestCookie.trialMockIds,
          liveRoomMatches: guestCookie.liveRoomMatches,
        };
        quotaInfo = {
          left: guestCheck.remaining,
          credits: 0,
          isPro: false,
          isGuest: true,
          isReview: guestCheck.isReview,
        };
      }
    } else if (user && supabase) {
      // PRO / Unlocked-Major members also update Daily Study Streak + earn Study-to-Earn Hourglass (+10s)
      const answeredTodayIds = extractServerAnsweredToday(profile?.stats_json, today);
      const isServerReview = answeredTodayIds.includes(questionId);
      const streakRes = applyDailyStudyStreak(profile?.stats_json, today);
      streakUpdate = {
        streak: streakRes.streak,
        changed: streakRes.changed,
        studiedToday: streakRes.studiedToday,
        milestonesClaimed: streakRes.milestonesClaimed,
        nextMilestone: streakRes.nextMilestone,
        reward: streakRes.reward,
      };
      let mergedStats: Record<string, unknown> = streakRes.nextStats;
      let shouldWrite = streakRes.changed;
      if (isCorrect && !isServerReview) {
        const tbRes = applyStudyCorrectForTimeBoost(mergedStats, isPro);
        mergedStats = {
          ...tbRes.nextStats,
          answered_today: {
            date: today,
            ids: [...answeredTodayIds, questionId].slice(-600),
          },
        };
        studyReward = tbRes.reward;
        shouldWrite = true;
      }
      if (shouldWrite && profile) {
        const dbWriter = getGorPorProAdminWriter(supabase);
        const { error: proUpdErr } = await dbWriter
          .from("gorporpro_profiles")
          .update({
            stats_json: mergedStats,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
        if (proUpdErr) {
          console.error(
            "[GorPorPro Check-Answer] PRO streak/studyReward update failed:",
            proUpdErr.message
          );
        }
      }
    }

    const singleRes = NextResponse.json(
      {
        ok: true,
        questionId: q.id,
        isCorrect,
        answerIndex: q.answerIndex,
        legalRef: q.legalRef,
        aiExplanation: q.aiExplanation,
        quota: quotaInfo,
        streakUpdate,
        studyReward,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );

    if (guestCookieToSet) {
      writeGuestQuotaCookie(singleRes, guestCookieToSet, req);
    }

    return singleRes;
  } catch (err) {
    console.error("[GorPorPro Check-Answer API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในการตรวจคำตอบ" },
      { status: 500 }
    );
  }
}
