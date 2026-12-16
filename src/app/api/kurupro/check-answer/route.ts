import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  checkArenaAnswerRateLimit,
  createRateLimitResponse,
  getArenaClientIp,
} from "@/utils/arenaRateLimit";
import { getKuruProAdminWriter } from "@/utils/kurupro/adminClient";
import {
  getQuestionById,
  type AiExplanation4D,
} from "@/data/kurupro/questions";
import { evaluateKuruProPass } from "@/data/kurupro/tracks";
import {
  FREE_DAILY_SINGLE_LIMIT,
  GUEST_DAILY_SINGLE_LIMIT,
  GUEST_DAILY_TRIAL_MOCK_LIMIT,
  NO_STORE_HEADERS,
  applyDailyStudyStreak,
  applyStudyCorrectForTimeBoost,
  extractServerAnsweredToday,
  getThaiDateKey,
  isProActive,
  readGuestQuotaCookie,
  writeGuestQuotaCookie,
  type StudyTimeBoostReward,
} from "@/utils/kurupro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

// --- Daily Quota Buckets (Layered with Shared Sliding-Window Rate Limiter) ---
interface DailyIdBucket {
  date: string;
  questionIds: Set<number>;
}

const guestDailyMap = new Map<string, DailyIdBucket>();
const bossDailyMap = new Map<string, DailyIdBucket>();
const trialMockDailyMap = new Map<string, DailyIdBucket>();
const BOSS_DAILY_FREE_LIMIT = 10; // 1 full Boss Raid (10 questions) per day for Guest / Free

function checkAndTrackBossDaily(
  key: string,
  persistedIds: number[],
  questionId: number,
  today: string
) {
  const bucket = getOrCreateDailyBucket(bossDailyMap, key, today);
  const merged = new Set<number>(persistedIds);
  for (const id of bucket.questionIds) merged.add(id);

  if (merged.has(questionId)) {
    const nextIds = Array.from(merged);
    return {
      allowed: true,
      isReview: true,
      remaining: Math.max(0, BOSS_DAILY_FREE_LIMIT - nextIds.length),
      nextIds,
    };
  }

  if (merged.size >= BOSS_DAILY_FREE_LIMIT) {
    return {
      allowed: false,
      isReview: false,
      remaining: 0,
      nextIds: Array.from(merged),
    };
  }

  merged.add(questionId);
  bucket.questionIds.add(questionId);
  const nextIds = Array.from(merged);
  return {
    allowed: true,
    isReview: false,
    remaining: Math.max(0, BOSS_DAILY_FREE_LIMIT - nextIds.length),
    nextIds,
  };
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
) {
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

  const tentative = new Set<number>(merged);
  for (const id of questionIds) tentative.add(id);

  if (tentative.size > dailyLimit) {
    return { allowed: false, nextTrialIds: Array.from(merged) };
  }

  for (const id of questionIds) bucket.questionIds.add(id);
  return { allowed: true, nextTrialIds: Array.from(tentative) };
}

interface ProfileQuotaRow {
  is_pro: boolean;
  credits: number;
  major: string | null;
  daily_quota_date: string | null;
  daily_quota_left: number;
  stats_json: Record<string, unknown> | null;
}

interface MockAnswerSubmission {
  questionId: number;
  selectedIndex: number | null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลคำขอไม่ถูกต้อง" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const mode = String(body.mode || "single").trim();
    const today = getThaiDateKey();
    const ip = getArenaClientIp(req);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

    // =========================================================================
    // MODE 1: SINGLE / BOSS QUESTION CHECK
    // =========================================================================
    if (mode === "single" || mode === "boss") {
      const rl = checkArenaAnswerRateLimit(req, "kurupro", {
        userId: user?.id,
        mode: "single",
      });
      if (!rl.allowed) {
        return createRateLimitResponse(rl, "check-answer", RESPONSE_HEADERS);
      }

      const questionId = Number(body.questionId);
      const selectedIndex = Number(body.selectedIndex);
      if (
        !Number.isInteger(questionId) ||
        questionId <= 0 ||
        !Number.isInteger(selectedIndex) ||
        selectedIndex < 0 ||
        selectedIndex > 4
      ) {
        return NextResponse.json(
          { ok: false, error: "ระบุรหัสข้อสอบหรือตัวเลือกไม่ถูกต้อง" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบรหัสนี้ในคลัง" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

      const isCorrect = q.answerIndex === selectedIndex;

      // --- Guest flow (Signed HttpOnly Cookie + IP Daily Guard: 5 Qs/day) ---
      if (!user) {
        if (mode === "boss") {
          const bossCheck = checkAndTrackBossDaily(`guest:${ip}`, [], questionId, today);
          if (!bossCheck.allowed) {
            return NextResponse.json(
              {
                ok: false,
                code: "BOSS_QUOTA_EXCEEDED",
                quotaLeft: 0,
                quotaMax: BOSS_DAILY_FREE_LIMIT,
                error:
                  "ใช้สิทธิ์ตีบอสฟรีครบ 1 รอบ (10 ข้อ) ของวันนี้แล้วครับ อัปเกรด KuruPro PRO เพื่อตีบอสไม่อั้นครับ",
              },
              { status: 403, headers: RESPONSE_HEADERS }
            );
          }

          return NextResponse.json(
            {
              ok: true,
              mode,
              questionId: q.id,
              isCorrect,
              correctIndex: q.answerIndex,
              answerIndex: q.answerIndex,
              legalRef: q.legalRef,
              aiExplanation: q.aiExplanation,
              isBoss: Boolean(q.is_boss),
              bossQuotaLeft: bossCheck.remaining,
              bossQuotaMax: BOSS_DAILY_FREE_LIMIT,
              isReview: bossCheck.isReview,
            },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }

        const cookieState = readGuestQuotaCookie(req);
        const guestCheck = checkAndTrackGuestSingle(
          ip,
          cookieState.singleIds,
          questionId,
          today
        );

        if (!guestCheck.allowed) {
          return NextResponse.json(
            {
              ok: false,
              code: "GUEST_QUOTA_EXCEEDED",
              quotaLeft: 0,
              quotaMax: GUEST_DAILY_SINGLE_LIMIT,
              error: `ทดลองทำฟรีครบ ${GUEST_DAILY_SINGLE_LIMIT} ข้อ/วันแล้ว — เข้าสู่ระบบด้วย LINE หรือ Google ฟรี เพื่อรับเพิ่มเป็น ${FREE_DAILY_SINGLE_LIMIT} ข้อ/วัน + Mini Mock 1 ชุดครับ`,
            },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }

        const res = NextResponse.json(
          {
            ok: true,
            mode,
            questionId: q.id,
            isCorrect,
            correctIndex: q.answerIndex,
            answerIndex: q.answerIndex,
            legalRef: q.legalRef,
            aiExplanation: q.aiExplanation,
            isBoss: Boolean(q.is_boss),
            quotaLeft: guestCheck.remaining,
            quotaMax: GUEST_DAILY_SINGLE_LIMIT,
            isReview: guestCheck.isReview,
            quota: {
              isPro: false,
              left: guestCheck.remaining,
              max: GUEST_DAILY_SINGLE_LIMIT,
              credits: 0,
              isReview: guestCheck.isReview,
            },
          },
          { status: 200, headers: RESPONSE_HEADERS }
        );

        writeGuestQuotaCookie(
          res,
          {
            ...cookieState,
            date: today,
            singleIds: guestCheck.nextSingleIds,
          },
          req
        );
        return res;
      }

      // --- Authenticated Member / PRO flow (Supabase + Admin Writer) ---
      const dbWriter = getKuruProAdminWriter(supabase);
      const { data: profile } = await dbWriter
        .from("kurupro_profiles")
        .select("is_pro, credits, major, daily_quota_date, daily_quota_left, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<ProfileQuotaRow>();

      const activePro = isProActive(profile);
      const answeredToday = extractServerAnsweredToday(profile?.stats_json, today);
      const isBossMode = mode === "boss";
      const bossTodayObj =
        profile?.stats_json &&
        typeof profile.stats_json === "object" &&
        profile.stats_json.boss_answered_today &&
        typeof profile.stats_json.boss_answered_today === "object"
          ? (profile.stats_json.boss_answered_today as { date?: string; ids?: unknown[] })
          : null;
      const persistedBossToday: number[] =
        bossTodayObj && bossTodayObj.date === today && Array.isArray(bossTodayObj.ids)
          ? bossTodayObj.ids.filter((n): n is number => Number.isInteger(n))
          : [];

      let isReview = answeredToday.includes(questionId);
      let nextCredits = profile?.credits ?? 0;
      let nextAnsweredToday = answeredToday;
      let nextBossAnsweredToday = persistedBossToday;
      let usedCredit = false;

      if (isBossMode) {
        if (!activePro) {
          const bossCheck = checkAndTrackBossDaily(
            `user:${user.id}`,
            persistedBossToday,
            questionId,
            today
          );
          if (!bossCheck.allowed) {
            return NextResponse.json(
              {
                ok: false,
                code: "BOSS_QUOTA_EXCEEDED",
                quotaLeft: 0,
                quotaMax: BOSS_DAILY_FREE_LIMIT,
                error:
                  "ใช้สิทธิ์ตีบอสฟรีครบ 1 รอบ (10 ข้อ) ของวันนี้แล้วครับ อัปเกรด KuruPro PRO เพื่อตีบอสไม่อั้นครับ",
              },
              { status: 403, headers: RESPONSE_HEADERS }
            );
          }
          isReview = bossCheck.isReview;
          nextBossAnsweredToday = bossCheck.nextIds;
        } else {
          isReview = persistedBossToday.includes(questionId);
          if (!isReview) nextBossAnsweredToday = [...persistedBossToday, questionId];
        }
      } else if (!activePro && !isReview) {
        if (answeredToday.length < FREE_DAILY_SINGLE_LIMIT) {
          nextAnsweredToday = [...answeredToday, questionId];
        } else if (nextCredits > 0) {
          nextCredits -= 1;
          usedCredit = true;
          nextAnsweredToday = [...answeredToday, questionId];
        } else {
          return NextResponse.json(
            {
              ok: false,
              code: "QUOTA_EXCEEDED",
              quotaLeft: 0,
              quotaMax: FREE_DAILY_SINGLE_LIMIT,
              credits: 0,
              error: `ใช้สิทธิ์ซ้อมฟรีครบ ${FREE_DAILY_SINGLE_LIMIT} ข้อของวันนี้แล้ว อัปเกรด KuruPro PRO เริ่มต้น 129 ฿ เพื่อซ้อมไม่อั้น 400 ข้อ + Full Mock 100 ข้อ / 90 นาทีครับ`,
            },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
      } else if (activePro && !isReview) {
        nextAnsweredToday = [...answeredToday, questionId];
      }

      const nextQuotaLeft = activePro
        ? FREE_DAILY_SINGLE_LIMIT
        : Math.max(0, FREE_DAILY_SINGLE_LIMIT - nextAnsweredToday.length);

      // Apply Study Streak (UTC+7) + Study-to-Earn Hourglass (+10s) + Boss Badge
      const baseStats: Record<string, unknown> =
        profile?.stats_json && typeof profile.stats_json === "object"
          ? { ...profile.stats_json }
          : { answered: 0, correct: 0, streak: 0 };

      const streakResult = applyDailyStudyStreak(baseStats, today);
      let updatedStats: Record<string, unknown> = {
        ...streakResult.nextStats,
        answered_today: { date: today, ids: nextAnsweredToday },
        boss_answered_today: { date: today, ids: nextBossAnsweredToday },
      };

      let timeBoostReward: StudyTimeBoostReward | null = null;
      if (isCorrect && !isReview) {
        const boostRes = applyStudyCorrectForTimeBoost(updatedStats, activePro);
        updatedStats = boostRes.nextStats;
        timeBoostReward = boostRes.reward;
      }

      if (q.is_boss && isCorrect) {
        const prevBadges = Array.isArray(updatedStats.boss_badges)
          ? (updatedStats.boss_badges as number[]).filter((n) => Number.isInteger(n))
          : [];
        if (!prevBadges.includes(q.id)) {
          updatedStats.boss_badges = [...prevBadges, q.id];
        }
      }

      if (profile) {
        await dbWriter
          .from("kurupro_profiles")
          .update({
            credits: nextCredits,
            daily_quota_date: today,
            daily_quota_left: nextQuotaLeft,
            stats_json: updatedStats,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
      } else {
        await dbWriter.from("kurupro_profiles").insert({
          user_id: user.id,
          daily_quota_date: today,
          daily_quota_left: nextQuotaLeft,
          credits: nextCredits,
          stats_json: updatedStats,
          updated_at: new Date().toISOString(),
        });
      }

      const streakUpdate = {
        streak: streakResult.streak,
        changed: streakResult.changed,
        studiedToday: streakResult.studiedToday,
        milestonesClaimed: streakResult.milestonesClaimed,
        nextMilestone: streakResult.nextMilestone,
        reward: streakResult.reward,
      };

      return NextResponse.json(
        {
          ok: true,
          mode,
          questionId: q.id,
          isCorrect,
          correctIndex: q.answerIndex,
          answerIndex: q.answerIndex,
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
          isBoss: Boolean(q.is_boss),
          isPro: activePro,
          quotaLeft: nextQuotaLeft,
          quotaMax: FREE_DAILY_SINGLE_LIMIT,
          credits: nextCredits,
          usedCredit,
          isReview,
          quota: {
            isPro: activePro,
            left: nextQuotaLeft,
            max: FREE_DAILY_SINGLE_LIMIT,
            credits: nextCredits,
            isReview,
          },
          streakInfo: {
            streak: streakResult.streak,
            studiedToday: streakResult.studiedToday,
            reward: streakResult.reward,
          },
          streakUpdate,
          timeBoostReward,
          studyReward: timeBoostReward,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // =========================================================================
    // MODE 2: MOCK EXAM GRADING (Mini Mock 20 Qs / Full Mock 100 Qs — 90 min)
    // =========================================================================
    if (mode === "mock") {
      const rl = checkArenaAnswerRateLimit(req, "kurupro", {
        userId: user?.id,
        mode: "mock",
      });
      if (!rl.allowed) {
        return createRateLimitResponse(rl, "check-answer-mock", RESPONSE_HEADERS);
      }

      const mockType = String(body.mockType || "mini").trim(); // "mini" | "full"
      const rawAnswers = Array.isArray(body.answers)
        ? (body.answers as MockAnswerSubmission[])
        : [];
      if (rawAnswers.length === 0 || rawAnswers.length > 120) {
        return NextResponse.json(
          { ok: false, error: "จำนวนข้อสอบที่ส่งตรวจไม่ถูกต้อง" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const questionIds = rawAnswers
        .map((a) => Number(a?.questionId))
        .filter((id) => Number.isInteger(id) && id > 0);

      let userMajor: string | null =
        typeof body.targetMajor === "string" && body.targetMajor.trim()
          ? body.targetMajor.trim()
          : null;

      if (mockType === "full") {
        if (!user) {
          return NextResponse.json(
            {
              ok: false,
              code: "PRO_REQUIRED",
              error: "Full Mock TGAT 100 ข้อ / 90 นาที สำหรับสมาชิก KuruPro PRO เท่านั้นครับ",
            },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
        const { data: profile } = await supabase
          .from("kurupro_profiles")
          .select("is_pro, major, stats_json")
          .eq("user_id", user.id)
          .maybeSingle<{ is_pro: boolean; major?: string | null; stats_json?: unknown }>();
        if (!isProActive(profile)) {
          return NextResponse.json(
            {
              ok: false,
              code: "PRO_REQUIRED",
              error: "กรุณาอัปเกรด KuruPro PRO เพื่อตรวจข้อสอบ Full Mock 100 ข้อ / 90 นาทีครับ",
            },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
        if (profile?.major) userMajor = profile.major;
      }

      // Guest trial mock guard (cookie + IP)
      const guestCookieState = !user ? readGuestQuotaCookie(req) : null;
      let nextTrialIds: number[] = [];
      if (!user && guestCookieState) {
        const trialCheck = checkAndTrackTrialMock(
          ip,
          guestCookieState.trialMockIds,
          questionIds,
          today,
          GUEST_DAILY_TRIAL_MOCK_LIMIT
        );
        if (!trialCheck.allowed) {
          return NextResponse.json(
            {
              ok: false,
              code: "TRIAL_MOCK_USED",
              error:
                "คุณใช้สิทธิ์ทดลอง Mini Mock ของวันนี้ครบแล้ว เข้าสู่ระบบฟรีหรืออัปเกรด PRO เพื่อซ้อมต่อได้ทันทีครับ",
            },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
        nextTrialIds = trialCheck.nextTrialIds;
      }

      let correctCount = 0;
      let unansweredCount = 0;
      const byCategory: Record<string, { correct: number; total: number; percent: number }> = {};
      const byCat: Record<string, { ok: number; n: number }> = {};
      const wrong: Array<{
        questionId: number;
        selectedIndex: number | null;
        answerIndex: number;
        legalRef: string;
        aiExplanation: AiExplanation4D;
      }> = [];
      const results: Array<{
        questionId: number;
        category: string;
        selectedIndex: number | null;
        correctIndex: number;
        isCorrect: boolean;
        legalRef: string;
        aiExplanation: AiExplanation4D;
      }> = [];

      for (const item of rawAnswers) {
        const qid = Number(item?.questionId);
        const sel =
          item?.selectedIndex === null || item?.selectedIndex === undefined
            ? null
            : Number(item.selectedIndex);
        const q = getQuestionById(qid);
        if (!q) continue;

        if (sel === null) unansweredCount += 1;
        const ok = sel !== null && Number.isInteger(sel) && sel === q.answerIndex;
        if (ok) correctCount += 1;

        if (!byCategory[q.category]) {
          byCategory[q.category] = { correct: 0, total: 0, percent: 0 };
        }
        byCategory[q.category].total += 1;
        if (ok) byCategory[q.category].correct += 1;

        if (!byCat[q.category]) {
          byCat[q.category] = { ok: 0, n: 0 };
        }
        byCat[q.category].n += 1;
        if (ok) byCat[q.category].ok += 1;

        if (!ok) {
          wrong.push({
            questionId: q.id,
            selectedIndex: sel,
            answerIndex: q.answerIndex,
            legalRef: q.legalRef,
            aiExplanation: q.aiExplanation,
          });
        }

        results.push({
          questionId: q.id,
          category: q.category,
          selectedIndex: sel,
          correctIndex: q.answerIndex,
          isCorrect: ok,
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
        });
      }

      for (const catKey of Object.keys(byCategory)) {
        const entry = byCategory[catKey];
        entry.percent =
          entry.total > 0 ? Math.round((entry.correct / entry.total) * 1000) / 10 : 0;
      }

      let markTrialMockUsed = false;

      // Persist trialMockUsed + Study Streak for authenticated member
      if (user) {
        const dbWriter = getKuruProAdminWriter(supabase);
        const { data: profile } = await dbWriter
          .from("kurupro_profiles")
          .select("is_pro, major, stats_json")
          .eq("user_id", user.id)
          .maybeSingle<{
            is_pro: boolean;
            major?: string | null;
            stats_json?: Record<string, unknown> | null;
          }>();

        if (!userMajor && profile?.major) {
          userMajor = profile.major;
        }

        const streakResult = applyDailyStudyStreak(profile?.stats_json, today);
        const nextStats: Record<string, unknown> = {
          ...streakResult.nextStats,
        };
        if (mockType === "mini" && !isProActive(profile)) {
          nextStats.trialMockUsed = true;
          nextStats.trialMockUsedAt = new Date().toISOString();
          markTrialMockUsed = true;
        }
        await dbWriter
          .from("kurupro_profiles")
          .update({
            stats_json: nextStats,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
      }

      // Evaluate TCAS Score out of 100 + Target Faculty comparison
      const evaluation = evaluateKuruProPass(correctCount, results.length, userMajor);

      const res = NextResponse.json(
        {
          ok: true,
          mode: "mock",
          mockType,
          total: results.length,
          correct: correctCount,
          correctCount,
          unanswered: unansweredCount,
          pct: evaluation.percent,
          ...evaluation,
          byCat,
          byCategory,
          wrong,
          results,
          trialMockUsed: markTrialMockUsed,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );

      if (!user && guestCookieState) {
        writeGuestQuotaCookie(
          res,
          {
            ...guestCookieState,
            date: today,
            trialMockIds: nextTrialIds,
          },
          req
        );
      }

      return res;
    }

    return NextResponse.json(
      { ok: false, error: `ไม่รองรับโหมด '${mode}'` },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[KuruPro Check-Answer API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดระหว่างตรวจคำตอบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
