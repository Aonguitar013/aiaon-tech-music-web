import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getSobTongtinAdminWriter } from "@/utils/sobtongtin/adminClient";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type SobTongtinQuestion,
} from "@/data/sobtongtin/questions";
import { getDivisionByRp, SOBTONGTIN_DIVISIONS } from "@/data/sobtongtin/tracks";
import {
  DEFAULT_STARTER_TIME_BOOSTS,
  NO_STORE_HEADERS,
  applyDailyStudyStreak,
  getMaxTimeBoosts,
  getThaiDateKey,
  getThaiWeekKey,
  isProActive,
} from "@/utils/sobtongtin/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const FREE_DAILY_TICKETS = 3;
const BATTLE_QUESTION_COUNT = 5;
const QUESTION_TIME_LIMIT_MS = 15_000;
const TIME_BOOST_EXTRA_MS = 10_000;
const MATCH_TOKEN_TTL_MS = 15 * 60_000;

interface BattleQuestsState {
  date: string;
  played: number;
  fastCorrect: number;
  wins: number;
  claimed: string[];
}

interface BattleStatsState {
  rp: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestStreak: number;
  shields: number;
  shieldWeek: string;
  ticketDate: string;
  ticketsUsed: number;
  timeBoosts: number;
  studyProgress: number;
  quests: BattleQuestsState;
  recentMatchIds: string[];
}

interface MatchTokenPayload {
  mid: string;
  uid: string;
  qids: number[];
  oppDiv: number;
  oppName: string;
  oppScore: number;
  iat: number;
  exp: number;
}

const OPPONENT_POOL: Record<number, readonly string[]> = {
  5: ["ต้นกล้า อบต.", "น้ำฝน เทศบาล", "ภูมิ ภาคกลาง", "มิ้นท์ อปท."],
  4: ["ณัฐพล นักวิเคราะห์", "ปาล์ม ธุรการ", "แอน นิติกรท้องถิ่น", "บอส กองคลัง"],
  3: ["กิตติ ชำนาญการ", "แพรว พัฒนาชุมชน", "เจมส์ อบจ.โซนใต้", "เนย ทรัพยากรบุคคล"],
  2: ["ธนกร รองปลัดฯ", "สิริ หัวหน้าสำนักปลัด", "เอก นิติกรชำนาญการ", "ฟ้า ผอ.กองคลัง"],
  1: ["ปลัดภาคิน อปท.", "ปลัดวรัญญา นคร", "ดร.ศิริชัย ท้องถิ่น", "ปลัดกฤต กสถ.ท็อป"],
};

let ephemeralDevBattleSecret: string | null = null;

function getBattleHmacKey(): Buffer {
  const seed =
    process.env.SOBTONGTIN_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LINE_LOGIN_CHANNEL_SECRET;

  if (!seed) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing SOBTONGTIN_QUOTA_SECRET for battle token signing");
    }
    if (!ephemeralDevBattleSecret) {
      ephemeralDevBattleSecret = crypto.randomBytes(32).toString("hex");
    }
    return crypto.createHash("sha256").update(`sobtongtin-battle-v1:${ephemeralDevBattleSecret}`).digest();
  }
  return crypto.createHash("sha256").update(`sobtongtin-battle-v1:${seed}`).digest();
}

function signToken(obj: unknown): string {
  const b64 = Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getBattleHmacKey()).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

function verifyToken<T>(raw: string): T | null {
  if (!raw || !raw.includes(".")) return null;
  const idx = raw.lastIndexOf(".");
  const b64 = raw.slice(0, idx);
  const sig = raw.slice(idx + 1);
  if (!b64 || !sig) return null;

  let expected: string;
  try {
    expected = crypto.createHmac("sha256", getBattleHmacKey()).update(b64).digest("base64url");
  } catch {
    return null;
  }

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    return JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function shuffleCopy<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeBattleState(raw: unknown, isPro: boolean): BattleStatsState {
  const today = getThaiDateKey();
  const week = getThaiWeekKey();
  const b = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const maxBoosts = getMaxTimeBoosts(isPro);

  const shieldWeek = typeof b.shieldWeek === "string" ? b.shieldWeek : "";
  const weeklyShieldDefault = isPro ? 3 : 1;
  const shields =
    shieldWeek === week
      ? Math.max(0, Math.floor(Number(b.shields) || 0))
      : Math.max(weeklyShieldDefault, Math.floor(Number(b.shields) || 0));

  const ticketDate = typeof b.ticketDate === "string" ? b.ticketDate : "";
  const ticketsUsed =
    ticketDate === today ? Math.max(0, Math.floor(Number(b.ticketsUsed) || 0)) : 0;

  const rawQ = b.quests && typeof b.quests === "object" ? (b.quests as Record<string, unknown>) : {};
  const quests: BattleQuestsState =
    rawQ.date === today
      ? {
          date: today,
          played: Math.max(0, Math.floor(Number(rawQ.played) || 0)),
          fastCorrect: Math.max(0, Math.floor(Number(rawQ.fastCorrect) || 0)),
          wins: Math.max(0, Math.floor(Number(rawQ.wins) || 0)),
          claimed: Array.isArray(rawQ.claimed) ? (rawQ.claimed as string[]) : [],
        }
      : { date: today, played: 0, fastCorrect: 0, wins: 0, claimed: [] };

  const rawBoosts =
    typeof b.timeBoosts === "number" && Number.isFinite(b.timeBoosts)
      ? Math.max(0, Math.min(maxBoosts, Math.floor(b.timeBoosts)))
      : DEFAULT_STARTER_TIME_BOOSTS;

  return {
    rp: Math.max(0, Math.floor(Number(b.rp) || 0)),
    wins: Math.max(0, Math.floor(Number(b.wins) || 0)),
    losses: Math.max(0, Math.floor(Number(b.losses) || 0)),
    draws: Math.max(0, Math.floor(Number(b.draws) || 0)),
    winStreak: Math.max(0, Math.floor(Number(b.winStreak) || 0)),
    bestStreak: Math.max(0, Math.floor(Number(b.bestStreak) || 0)),
    shields,
    shieldWeek: week,
    ticketDate: today,
    ticketsUsed,
    timeBoosts: rawBoosts,
    studyProgress: Math.max(0, Math.min(4, Math.floor(Number(b.studyProgress) || 0))),
    quests,
    recentMatchIds: Array.isArray(b.recentMatchIds)
      ? (b.recentMatchIds as string[]).slice(-30)
      : [],
  };
}

function pickMatchQuestions(subject: string, playerDiv: number): SobTongtinQuestion[] {
  let pool: SobTongtinQuestion[];
  switch (subject) {
    case "local_law":
      pool = CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (กฎหมายท้องถิ่น)");
      break;
    case "general_ability":
      pool = CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ความสามารถทั่วไป)");
      break;
    case "thai_lang":
      pool = CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ภาษาไทย)");
      break;
    case "english":
      pool = CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ภาษาอังกฤษ)");
      break;
    default:
      pool = [...CORE_QUESTIONS];
      break;
  }

  // Higher divisions (Div 3→1) prioritize trap questions
  if (playerDiv <= 3) {
    const traps = shuffleCopy(pool.filter((q) => q.isTrap));
    const rest = shuffleCopy(pool.filter((q) => !q.isTrap));
    return [...traps, ...rest].slice(0, BATTLE_QUESTION_COUNT);
  }
  return shuffleCopy(pool).slice(0, BATTLE_QUESTION_COUNT);
}

function simulateOpponentScore(oppDiv: number, questionCount: number): number {
  const accuracyByDiv: Record<number, number> = { 5: 0.45, 4: 0.58, 3: 0.7, 2: 0.8, 1: 0.88 };
  const acc = accuracyByDiv[oppDiv] ?? 0.55;
  let score = 0;
  for (let i = 0; i < questionCount; i++) {
    const isFinal = i === questionCount - 1;
    if (Math.random() < acc) {
      const speedBonus = Math.floor(Math.random() * 45) + 15;
      score += (100 + speedBonus) * (isFinal ? 2 : 1);
    }
  }
  return score;
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { ok: false, code: "AUTH_REQUIRED", error: "กรุณาเข้าสู่ระบบเพื่อดูข้อมูลลีกดวล 1v1 ครับ" },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    const dbWriter = getSobTongtinAdminWriter(supabase);
    const { data: profile } = await dbWriter
      .from("sobtongtin_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: Record<string, unknown> | null }>();

    const activePro = isProActive(profile);
    const battle = normalizeBattleState(profile?.stats_json?.battle, activePro);
    const division = getDivisionByRp(battle.rp);

    return NextResponse.json(
      {
        ok: true,
        isPro: activePro,
        division,
        divisions: SOBTONGTIN_DIVISIONS,
        ticketsLeft: activePro ? null : Math.max(0, FREE_DAILY_TICKETS - battle.ticketsUsed),
        ticketsMax: activePro ? null : FREE_DAILY_TICKETS,
        battle,
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[SobTongtin Battle GET] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดข้อมูลสนามดวลได้" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { ok: false, code: "AUTH_REQUIRED", error: "กรุณาเข้าสู่ระบบก่อนลงดวล 1v1 ครับ" },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลคำขอไม่ถูกต้อง" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const action = String(body.action || "").trim();
    const dbWriter = getSobTongtinAdminWriter(supabase);

    const { data: profile } = await dbWriter
      .from("sobtongtin_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: Record<string, unknown> | null }>();

    const activePro = isProActive(profile);
    const baseStats: Record<string, unknown> =
      profile?.stats_json && typeof profile.stats_json === "object"
        ? { ...profile.stats_json }
        : { answered: 0, correct: 0, streak: 1 };
    const battle = normalizeBattleState(baseStats.battle, activePro);
    const playerDiv = getDivisionByRp(battle.rp);

    // -------------------------------------------------------------------------
    // ACTION 1: START RANKED MATCH
    // -------------------------------------------------------------------------
    if (action === "start") {
      if (!activePro && battle.ticketsUsed >= FREE_DAILY_TICKETS) {
        return NextResponse.json(
          {
            ok: false,
            code: "NO_TICKETS",
            error: `ใช้ตั๋วดวลฟรีครบ ${FREE_DAILY_TICKETS} ตาของวันนี้แล้ว อัปเกรด SobTongtin PRO เพื่อดวล 1v1 ไม่อั้นครับ`,
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      const subject = String(body.subject || "all").trim();
      const picked = pickMatchQuestions(subject, playerDiv.div);
      if (picked.length === 0) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบในหมวดที่เลือก" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

      // Giant Killer opportunity: 25% chance to match 1 division higher (if not Div 1)
      const oppDivNum =
        playerDiv.div > 1 && Math.random() < 0.25 ? playerDiv.div - 1 : playerDiv.div;
      const oppPool = OPPONENT_POOL[oppDivNum] || OPPONENT_POOL[5];
      const oppName = oppPool[Math.floor(Math.random() * oppPool.length)];
      const oppScore = simulateOpponentScore(oppDivNum, picked.length);
      const matchId = `STD-${crypto.randomBytes(6).toString("hex")}`;
      const now = Date.now();

      const tokenPayload: MatchTokenPayload = {
        mid: matchId,
        uid: user.id,
        qids: picked.map((q) => q.id),
        oppDiv: oppDivNum,
        oppName,
        oppScore,
        iat: now,
        exp: now + MATCH_TOKEN_TTL_MS,
      };

      const matchToken = signToken(tokenPayload);

      if (!activePro) {
        battle.ticketsUsed += 1;
        baseStats.battle = battle;
        await dbWriter
          .from("sobtongtin_profiles")
          .upsert(
            {
              user_id: user.id,
              stats_json: baseStats,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
      }

      return NextResponse.json(
        {
          ok: true,
          matchId,
          matchToken,
          opponent: {
            name: oppName,
            div: oppDivNum,
            isGiant: oppDivNum < playerDiv.div,
          },
          questions: picked.map(stripAnswer), // SECURITY: 0 Leaked Answers
          ticketsLeft: activePro ? null : Math.max(0, FREE_DAILY_TICKETS - battle.ticketsUsed),
          timeBoosts: battle.timeBoosts,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 2: USE TIME BOOST HOURGLASS (+10s) -> Returns signed boostReceipt
    // -------------------------------------------------------------------------
    if (action === "use_boost") {
      const matchToken = String(body.matchToken || "");
      const qIndex = Number(body.qIndex);
      const payload = verifyToken<MatchTokenPayload>(matchToken);
      if (!payload || payload.uid !== user.id || payload.exp < Date.now()) {
        return NextResponse.json(
          { ok: false, error: "โทเค็นแมตช์ไม่ถูกต้องหรือหมดอายุ" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      if (!Number.isInteger(qIndex) || qIndex < 0 || qIndex >= payload.qids.length) {
        return NextResponse.json(
          { ok: false, error: "ลำดับข้อไม่ถูกต้อง" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      if (battle.timeBoosts <= 0) {
        return NextResponse.json(
          { ok: false, code: "NO_BOOST", error: "นาฬิกาทรายหมดแล้ว ซ้อมตอบถูก 5 ข้อเพื่อรับเพิ่มฟรี!" },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      battle.timeBoosts -= 1;
      baseStats.battle = battle;
      await dbWriter
        .from("sobtongtin_profiles")
        .update({ stats_json: baseStats, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);

      const boostReceipt = signToken({ mid: payload.mid, uid: user.id, qIndex });
      return NextResponse.json(
        {
          ok: true,
          boostReceipt,
          extraMs: TIME_BOOST_EXTRA_MS,
          timeBoostsLeft: battle.timeBoosts,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 3: HINT 50:50 (eliminates 2 wrong options server-side)
    // -------------------------------------------------------------------------
    if (action === "hint") {
      const matchToken = String(body.matchToken || "");
      const qIndex = Number(body.qIndex);
      const payload = verifyToken<MatchTokenPayload>(matchToken);
      if (!payload || payload.uid !== user.id || payload.exp < Date.now()) {
        return NextResponse.json(
          { ok: false, error: "โทเค็นแมตช์ไม่ถูกต้อง" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const qid = payload.qids[qIndex];
      const q = qid ? getQuestionById(qid) : undefined;
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }
      const wrongIndices = shuffleCopy([0, 1, 2, 3].filter((i) => i !== q.answerIndex)).slice(0, 2);
      return NextResponse.json(
        { ok: true, eliminatedIndices: wrongIndices },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 4: FINISH & GRADE MATCH SERVER-SIDE
    // -------------------------------------------------------------------------
    if (action === "finish") {
      const matchToken = String(body.matchToken || "");
      const payload = verifyToken<MatchTokenPayload>(matchToken);
      if (!payload || payload.uid !== user.id || payload.exp < Date.now()) {
        return NextResponse.json(
          { ok: false, error: "โทเค็นแมตช์ไม่ถูกต้องหรือหมดอายุ" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      if (battle.recentMatchIds.includes(payload.mid)) {
        return NextResponse.json(
          { ok: false, code: "DUPLICATE_MATCH", error: "แมตช์นี้ถูกบันทึกผลไปแล้ว" },
          { status: 409, headers: RESPONSE_HEADERS }
        );
      }

      const rawAnswers = Array.isArray(body.answers)
        ? (body.answers as Array<{ selectedIndex: number | null; elapsedMs?: number; boostReceipt?: string }>)
        : [];

      let playerScore = 0;
      let correctCount = 0;
      let fastCorrectCount = 0;
      const review = payload.qids.map((qid, idx) => {
        const q = getQuestionById(qid);
        const ans = rawAnswers[idx];
        const sel =
          ans && ans.selectedIndex !== null && ans.selectedIndex !== undefined
            ? Number(ans.selectedIndex)
            : null;
        let maxTime = QUESTION_TIME_LIMIT_MS;
        if (ans?.boostReceipt) {
          const br = verifyToken<{ mid: string; uid: string; qIndex: number }>(ans.boostReceipt);
          if (br && br.mid === payload.mid && br.uid === user.id && br.qIndex === idx) {
            maxTime += TIME_BOOST_EXTRA_MS;
          }
        }
        const elapsedMs = Math.max(0, Math.min(maxTime + 2000, Number(ans?.elapsedMs) || maxTime));
        const inTime = elapsedMs <= maxTime + 1500;
        const isCorrect = Boolean(q && sel !== null && sel === q.answerIndex && inTime);
        const isFinal = idx === payload.qids.length - 1;

        let points = 0;
        if (isCorrect) {
          correctCount += 1;
          if (elapsedMs <= 6000) fastCorrectCount += 1;
          const speedBonus = Math.max(0, Math.round(((maxTime - Math.min(elapsedMs, maxTime)) / maxTime) * 60));
          points = (100 + speedBonus) * (isFinal ? 2 : 1);
          playerScore += points;
        }

        return {
          questionId: qid,
          selectedIndex: sel,
          correctIndex: q?.answerIndex ?? -1,
          isCorrect,
          points,
          legalRef: q?.legalRef || "",
          aiExplanation: q?.aiExplanation || null,
        };
      });

      const outcome: "win" | "loss" | "draw" =
        playerScore > payload.oppScore
          ? "win"
          : playerScore < payload.oppScore
          ? "loss"
          : "draw";

      let rpDelta = 0;
      let shieldUsed = false;
      let giantKillerBonus = 0;

      if (outcome === "win") {
        battle.wins += 1;
        battle.winStreak += 1;
        battle.bestStreak = Math.max(battle.bestStreak, battle.winStreak);
        giantKillerBonus = payload.oppDiv < playerDiv.div ? 5 : 0;
        rpDelta = 25 + Math.min(15, (battle.winStreak - 1) * 5) + giantKillerBonus;
        battle.rp += rpDelta;
      } else if (outcome === "loss") {
        battle.losses += 1;
        battle.winStreak = 0;
        if (battle.shields > 0 && battle.rp > 0) {
          battle.shields -= 1;
          shieldUsed = true;
          rpDelta = 0;
        } else {
          rpDelta = -12;
          battle.rp = Math.max(0, battle.rp + rpDelta);
        }
      } else {
        battle.draws += 1;
        rpDelta = 5;
        battle.rp += rpDelta;
      }

      battle.quests.played += 1;
      battle.quests.fastCorrect += fastCorrectCount;
      if (outcome === "win") battle.quests.wins += 1;
      battle.recentMatchIds = [...battle.recentMatchIds.slice(-29), payload.mid];

      const today = getThaiDateKey();
      const streakResult = applyDailyStudyStreak(baseStats, today);
      const nextStats: Record<string, unknown> = {
        ...streakResult.nextStats,
        battle,
      };

      await dbWriter
        .from("sobtongtin_profiles")
        .upsert(
          {
            user_id: user.id,
            stats_json: nextStats,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

      const newDivision = getDivisionByRp(battle.rp);

      return NextResponse.json(
        {
          ok: true,
          outcome,
          playerScore,
          opponentScore: payload.oppScore,
          correctCount,
          rpDelta,
          giantKillerBonus,
          shieldUsed,
          division: newDivision,
          battle,
          review,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: `ไม่รองรับคำสั่ง '${action}'` },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[SobTongtin Battle POST] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในระบบดวล 1v1" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
