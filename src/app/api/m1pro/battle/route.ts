import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getM1ProAdminWriter } from "@/utils/m1pro/adminClient";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type M1Question,
} from "@/data/m1pro/questions";
import {
  applyDailyStudyStreak,
  getThaiDateKey,
  getThaiWeekKey,
  isProActive,
} from "@/utils/m1pro/quotaCookie";

export const runtime = "nodejs";

const FREE_DAILY_TICKETS = 3;
const BATTLE_QUESTION_COUNT = 5;
const QUESTION_TIME_LIMIT_MS = 15_000;
const FAIR_PLAY_HINTS_MAX = 1; // Fair Play: everyone gets 1 hint per match

export interface DivisionInfo {
  div: number;
  name: string;
  tier: string;
  minRp: number;
  nextRp: number | null;
  color: string;
}

const DIVISIONS: DivisionInfo[] = [
  { div: 5, name: "Division 5", tier: "Bronze Challenger", minRp: 0, nextRp: 100, color: "#B45309" },
  { div: 4, name: "Division 4", tier: "Silver Tactician", minRp: 100, nextRp: 250, color: "#475569" },
  { div: 3, name: "Division 3", tier: "Gold Striker", minRp: 250, nextRp: 450, color: "#D97706" },
  { div: 2, name: "Division 2", tier: "Platinum Ace", minRp: 450, nextRp: 700, color: "#0369A1" },
  { div: 1, name: "Division 1", tier: "Grandmaster M.1", minRp: 700, nextRp: null, color: "#7C3AED" },
];

function getDivisionForRp(rp: number): DivisionInfo {
  const safe = Math.max(0, Math.floor(rp));
  for (let i = DIVISIONS.length - 1; i >= 0; i--) {
    if (safe >= DIVISIONS[i].minRp) return DIVISIONS[i];
  }
  return DIVISIONS[0];
}

interface BattleQuestsState {
  date: string;
  played: number;
  fastCorrect: number;
  wins: number;
  claimed: string[];
}

interface BattleProfileState {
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
  quests: BattleQuestsState;
  recentMatchIds?: string[];
}

function getComboBonus(streak: number): number {
  if (streak <= 1) return 0;
  if (streak === 2) return 50;
  if (streak === 3) return 100;
  if (streak === 4) return 150;
  return 200;
}

function normalizeBattleState(statsJson: unknown, isPro: boolean): BattleProfileState {
  const today = getThaiDateKey();
  const currentWeek = getThaiWeekKey();
  const root =
    statsJson && typeof statsJson === "object"
      ? (statsJson as Record<string, unknown>)
      : {};
  const b =
    root.battle && typeof root.battle === "object"
      ? (root.battle as Record<string, unknown>)
      : {};

  const sameDay = b.ticketDate === today;
  const sameWeek = b.shieldWeek === currentWeek;
  const weeklyShields = isPro ? 3 : 1;

  const rawQ =
    b.quests && typeof b.quests === "object"
      ? (b.quests as Record<string, unknown>)
      : {};
  const questSameDay = rawQ.date === today;
  const quests: BattleQuestsState = {
    date: today,
    played: questSameDay ? Math.max(0, Math.floor(Number(rawQ.played) || 0)) : 0,
    fastCorrect: questSameDay ? Math.max(0, Math.floor(Number(rawQ.fastCorrect) || 0)) : 0,
    wins: questSameDay ? Math.max(0, Math.floor(Number(rawQ.wins) || 0)) : 0,
    claimed:
      questSameDay && Array.isArray(rawQ.claimed)
        ? rawQ.claimed.filter((x): x is string => typeof x === "string")
        : [],
  };

  return {
    rp: Math.max(0, Math.floor(Number(b.rp) || 0)),
    wins: Math.max(0, Math.floor(Number(b.wins) || 0)),
    losses: Math.max(0, Math.floor(Number(b.losses) || 0)),
    draws: Math.max(0, Math.floor(Number(b.draws) || 0)),
    winStreak: Math.max(0, Math.floor(Number(b.winStreak) || 0)),
    bestStreak: Math.max(0, Math.floor(Number(b.bestStreak) || 0)),
    shields:
      sameWeek && typeof b.shields === "number" && Number.isFinite(b.shields)
        ? Math.max(0, Math.floor(b.shields))
        : weeklyShields,
    shieldWeek: currentWeek,
    ticketDate: today,
    ticketsUsed: sameDay ? Math.max(0, Math.floor(Number(b.ticketsUsed) || 0)) : 0,
    quests,
    recentMatchIds: Array.isArray(b.recentMatchIds)
      ? b.recentMatchIds.filter((x): x is string => typeof x === "string").slice(-20)
      : [],
  };
}

interface OpponentStep {
  qId: number;
  correct: boolean;
  picked: number;
  elapsedMs: number;
  points: number;
}

interface MatchTokenPayload {
  mid?: string;
  uid: string;
  qIds: number[];
  oppName: string;
  oppDiv: number;
  oppAvatar: string;
  oppSteps: OpponentStep[];
  useShield: boolean;
  createdAt: number;
}

function getSigningKey(): Buffer {
  const seed =
    process.env.M1PRO_QUOTA_SECRET ||
    process.env.KRURANK_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "m1pro-battle-dev";
  return crypto.createHash("sha256").update(`m1pro-battle-v1:${seed}`).digest();
}

function signMatchToken(payload: MatchTokenPayload): string {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningKey()).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

function verifyMatchToken(token: string): MatchTokenPayload | null {
  if (!token || !token.includes(".")) return null;
  const idx = token.lastIndexOf(".");
  const b64 = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac("sha256", getSigningKey()).update(b64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as MatchTokenPayload;
    if (!parsed || !Array.isArray(parsed.qIds) || Date.now() - parsed.createdAt > 15 * 60_000) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface ChallengePayload {
  n: string;    // Challenger display name
  d: number;    // Challenger division (1..5)
  q: number[];  // Exact 5 question IDs
  t: number[];  // Challenger elapsedMs per question
  p: number[];  // Challenger points per question
  s: number;    // Challenger total score
  ts: number;   // Issued epoch seconds
}

function signChallengeCode(payload: ChallengePayload): string {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(`duel:${b64}`)
    .digest("base64url")
    .slice(0, 16);
  return `M1D-${b64}.${sig}`;
}

function verifyChallengeCode(raw: string): ChallengePayload | null {
  const trimmed = String(raw || "").trim();
  const clean = trimmed.startsWith("M1D-") ? trimmed.slice(4) : trimmed;
  if (!clean || !clean.includes(".")) return null;
  const idx = clean.lastIndexOf(".");
  const b64 = clean.slice(0, idx);
  const sig = clean.slice(idx + 1);
  if (!b64 || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSigningKey())
    .update(`duel:${b64}`)
    .digest("base64url")
    .slice(0, 16);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as ChallengePayload;
    if (
      !parsed ||
      !Array.isArray(parsed.q) ||
      parsed.q.length !== BATTLE_QUESTION_COUNT ||
      !Array.isArray(parsed.t) ||
      !Array.isArray(parsed.p)
    ) {
      return null;
    }
    // Valid for 30 days
    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.ts && nowSec - parsed.ts > 30 * 86400) return null;
    return parsed;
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

function computeSpeedPoints(isCorrect: boolean, elapsedMs: number): number {
  if (!isCorrect) return 0;
  const clamped = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Math.floor(elapsedMs)));
  const speedRatio = Math.max(0, 1 - clamped / QUESTION_TIME_LIMIT_MS);
  return 500 + Math.round(500 * speedRatio);
}

const GHOST_OPPONENTS = [
  { name: "น้องพีช วิทย์-คณิต", avatar: "🧪" },
  { name: "กัปตัน Gifted ป.6", avatar: "🚀" },
  { name: "มิ้นท์ เตรียมเข้า ม.1", avatar: "⭐" },
  { name: "ต้นกล้า สายคำนวณ", avatar: "🧮" },
  { name: "บอส ป.6/1", avatar: "🔥" },
  { name: "แพรวา ห้อง EP", avatar: "🌍" },
  { name: "ฟิล์ม ตัวเต็ง ม.1", avatar: "⚡" },
  { name: "น้ำใส สายวิทย์", avatar: "🔬" },
  { name: "เจมส์ เก่งทุกวิชา", avatar: "🏆" },
  { name: "ข้าวปั้น ป.6", avatar: "🎯" },
];

function buildGhostOpponent(playerDiv: number, qs: M1Question[]) {
  const pick = GHOST_OPPONENTS[Math.floor(Math.random() * GHOST_OPPONENTS.length)];
  const oppDiv = Math.max(1, Math.min(5, playerDiv + (Math.random() < 0.25 ? -1 : 0)));
  // Higher division = higher accuracy & slightly faster response
  const accByDiv: Record<number, number> = { 5: 0.55, 4: 0.65, 3: 0.74, 2: 0.82, 1: 0.88 };
  const baseAcc = accByDiv[oppDiv] ?? 0.65;

  const steps: OpponentStep[] = qs.map((q) => {
    const correct = Math.random() < baseAcc;
    let picked = q.answerIndex;
    if (!correct) {
      const wrongChoices = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
      picked = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
    }
    const minMs = oppDiv <= 2 ? 2400 : 3400;
    const maxMs = oppDiv <= 2 ? 8500 : 11800;
    const elapsedMs = Math.floor(minMs + Math.random() * (maxMs - minMs));
    const points = computeSpeedPoints(correct, elapsedMs);
    return { qId: q.id, correct, picked, elapsedMs, points };
  });

  return {
    name: pick.name,
    avatar: pick.avatar,
    div: oppDiv,
    tier: getDivisionForRp(DIVISIONS.find((d) => d.div === oppDiv)?.minRp ?? 0).tier,
    steps,
  };
}

function getPoolBySubject(subject: string): M1Question[] {
  switch (subject) {
    case "math":
      return CORE_QUESTIONS.filter((q) => q.category === "คณิตศาสตร์");
    case "science":
      return CORE_QUESTIONS.filter((q) => q.category === "วิทยาศาสตร์");
    case "english":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาษาอังกฤษ");
    case "thai":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาษาไทย");
    case "social":
      return CORE_QUESTIONS.filter((q) => q.category === "สังคมศึกษา");
    default:
      return CORE_QUESTIONS;
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

    if (!user) {
      const divInfo = getDivisionForRp(0);
      return NextResponse.json({
        ok: true,
        authenticated: false,
        requiresLogin: true,
        isPro: false,
        battle: {
          rp: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          winStreak: 0,
          bestStreak: 0,
          shields: 0,
          ticketsLeft: 0,
          ticketsMax: FREE_DAILY_TICKETS,
          division: divInfo,
        },
      });
    }

    const { data: profile } = await supabase
      .from("m1pro_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();

    const isPro = isProActive(profile);
    const state = normalizeBattleState(profile?.stats_json, isPro);
    const divInfo = getDivisionForRp(state.rp);

    return NextResponse.json(
      {
        ok: true,
        authenticated: true,
        isPro,
        battle: {
          ...state,
          ticketsLeft: isPro ? 999 : Math.max(0, FREE_DAILY_TICKETS - state.ticketsUsed),
          ticketsMax: FREE_DAILY_TICKETS,
          division: divInfo,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[M1Pro Battle GET] Error:", err);
    return NextResponse.json({ ok: false, error: "ไม่สามารถโหลดข้อมูล Battle ได้" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "คำขอไม่ถูกต้อง" }, { status: 400 });
    }

    const action = String(body.action || "");
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

    let isPro = false;
    let profileStats: Record<string, unknown> = {};
    let hasProfileRow = false;

    if (user) {
      const { data: profile } = await supabase
        .from("m1pro_profiles")
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();
      if (profile) {
        hasProfileRow = true;
        isPro = isProActive(profile);
        if (profile.stats_json && typeof profile.stats_json === "object") {
          profileStats = profile.stats_json as Record<string, unknown>;
        }
      }
    }

    // =====================================================
    // ACTION 0: PREVIEW FRIEND CHALLENGE CODE (?duel=M1D-...)
    // =====================================================
    if (action === "preview_challenge") {
      const ch = verifyChallengeCode(String(body.challengeCode || ""));
      if (!ch) {
        return NextResponse.json(
          { ok: false, error: "รหัสท้าดวลไม่ถูกต้องหรือหมดอายุแล้วครับ" },
          { status: 400 }
        );
      }
      const qs = ch.q.map((id) => getQuestionById(id)).filter((x): x is M1Question => Boolean(x));
      if (qs.length < BATTLE_QUESTION_COUNT) {
        return NextResponse.json({ ok: false, error: "ไม่พบชุดข้อสอบในคำท้าดวลนี้" }, { status: 404 });
      }
      const cats = Array.from(new Set(qs.map((q) => q.category)));
      const subjectLabel = cats.length === 1 ? cats[0] : "รวม 5 วิชา ม.1";
      const correctCount = ch.p.filter((pts) => pts > 0).length;

      return NextResponse.json(
        {
          ok: true,
          challenger: {
            name: ch.n || "เพื่อนสายดวล",
            div: ch.d || 5,
            score: ch.s || 0,
            correctCount,
            subjectLabel,
          },
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // ACTION 1: START 1v1 BATTLE MATCH (5 Questions — Random or Friend Challenge)
    // =====================================================
    if (action === "start") {
      if (!user) {
        return NextResponse.json(
          {
            ok: false,
            code: "AUTH_REQUIRED",
            error: "โหมดดวล 1vs1 ไต่แรงก์ Division สงวนสิทธิ์สำหรับสมาชิกที่เข้าสู่ระบบฟรี (LINE / Google) ครับ!",
          },
          { status: 401 }
        );
      }
      const subject = String(body.subject || "all").trim();
      const wantShield = Boolean(body.useShield);
      const rawChallengeCode = String(body.challengeCode || "").trim();
      const battleState = normalizeBattleState(profileStats, isPro);

      if (!isPro && battleState.ticketsUsed >= FREE_DAILY_TICKETS) {
        return NextResponse.json(
          {
            ok: false,
            code: "BATTLE_TICKETS_EXHAUSTED",
            error: "ตั๋วดวล 1v1 ฟรีครบ 3 แมตช์วันนี้แล้ว! อัปเกรด M1Pro PRO เพื่อดวลไต่แรงก์ไม่อั้น + โล่กันตก 3 ใบ/สัปดาห์ครับ",
          },
          { status: 403 }
        );
      }

      let selected: M1Question[] = [];
      let opponentInfo: { name: string; avatar: string; div: number; tier: string; steps: OpponentStep[]; isFriendChallenge?: boolean };

      if (rawChallengeCode) {
        const ch = verifyChallengeCode(rawChallengeCode);
        if (!ch) {
          return NextResponse.json({ ok: false, error: "รหัสท้าดวลจากเพื่อนไม่ถูกต้องหรือหมดอายุแล้ว" }, { status: 400 });
        }
        selected = ch.q.map((id) => getQuestionById(id)).filter((x): x is M1Question => Boolean(x));
        if (selected.length < BATTLE_QUESTION_COUNT) {
          return NextResponse.json({ ok: false, error: "ไม่พบชุดข้อสอบในคำท้าดวลนี้" }, { status: 404 });
        }
        const friendSteps: OpponentStep[] = selected.map((q, i) => {
          const pts = Math.max(0, Math.min(1000, Number(ch.p[i]) || 0));
          const elapsedMs = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Number(ch.t[i]) || 6000));
          const correct = pts > 0;
          return {
            qId: q.id,
            correct,
            picked: correct ? q.answerIndex : (q.answerIndex + 1) % 4,
            elapsedMs,
            points: pts,
          };
        });
        const friendDiv = Math.max(1, Math.min(5, Number(ch.d) || 5));
        opponentInfo = {
          name: ch.n || "เพื่อนสายดวล",
          avatar: "🤝",
          div: friendDiv,
          tier: getDivisionForRp(DIVISIONS.find((d) => d.div === friendDiv)?.minRp ?? 0).tier,
          steps: friendSteps,
          isFriendChallenge: true,
        };
      } else {
        const pool = getPoolBySubject(subject);
        selected = shuffleCopy(pool).slice(0, BATTLE_QUESTION_COUNT);
        if (selected.length < BATTLE_QUESTION_COUNT) {
          return NextResponse.json({ ok: false, error: "คลังข้อสอบไม่เพียงพอ" }, { status: 500 });
        }
        const playerDiv = getDivisionForRp(battleState.rp).div;
        opponentInfo = buildGhostOpponent(playerDiv, selected);
      }

      const actualUseShield = wantShield && battleState.shields > 0;

      const tokenPayload: MatchTokenPayload = {
        mid: crypto.randomUUID(),
        uid: user ? user.id : "guest",
        qIds: selected.map((q) => q.id),
        oppName: opponentInfo.name,
        oppDiv: opponentInfo.div,
        oppAvatar: opponentInfo.avatar,
        oppSteps: opponentInfo.steps,
        useShield: actualUseShield,
        createdAt: Date.now(),
      };
      const matchToken = signMatchToken(tokenPayload);

      // Deduct 1 free ticket on server for logged-in free user
      if (user && !isPro) {
        const nextBattle: BattleProfileState = {
          ...battleState,
          ticketsUsed: battleState.ticketsUsed + 1,
        };
        const nextStats = { ...profileStats, battle: nextBattle };
        const dbWriter = getM1ProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("m1pro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("m1pro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "นักเรียนเตรียมสอบ ม.1",
              stats_json: nextStats,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
        }
      }

      return NextResponse.json(
        {
          ok: true,
          serverNow: Date.now(),
          autoAdvanceMs: 2500,
          matchToken,
          timeLimitMs: QUESTION_TIME_LIMIT_MS,
          useShield: actualUseShield,
          hintsMax: FAIR_PLAY_HINTS_MAX,
          opponent: {
            name: opponentInfo.name,
            avatar: opponentInfo.avatar,
            div: opponentInfo.div,
            tier: opponentInfo.tier,
            isFriendChallenge: Boolean(opponentInfo.isFriendChallenge),
            // Send only opponent answer timestamps so UI can show "⚡ คู่แข่งตอบแล้ว!" live
            answerTimesMs: opponentInfo.steps.map((s) => s.elapsedMs),
          },
          questions: selected.map(stripAnswer),
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // ACTION 1.5: CHEEKY MASCOT 50:50 HINT (ZERO ANSWER LEAK)
    // =====================================================
    if (action === "hint") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json({ ok: false, error: "เซสชันการดวลหมดอายุ กรุณาเริ่มแมตช์ใหม่" }, { status: 400 });
      }
      const questionId = Number(body.questionId);
      if (!token.qIds.includes(questionId)) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" }, { status: 400 });
      }
      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }

      // Deterministic 50:50 elimination per (match, question) so re-calling hint can never reveal the answer
      const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== q.answerIndex);
      const hintSeed = crypto
        .createHmac("sha256", getSigningKey())
        .update(`hint:${token.mid || token.createdAt}:${q.id}`)
        .digest();
      const keepIdx = hintSeed[0] % wrongIndices.length;
      const eliminatedIndices = wrongIndices
        .filter((_, idx) => idx !== keepIdx)
        .sort((a, b) => a - b);

      const quips = [
        "เอ๊าา ข้อแค่นี้ก็งงเหรอ? อ่ะ พี่เหมียวตัดช้อยส์หลอกทิ้งให้ 2 ข้อ เหลือแค่นี้รีบจิ้มเลยนะ!",
        "แอบมากระซิบเบาๆ... อย่าให้ฝั่งตรงข้ามเห็นนะ ข้อนี้ตัดตัวหลอกออกให้ 2 ข้อละ จิ้มเร็ว!",
        "ใช้ตัวช่วยแล้วนะเจ้าศิษย์รัก! อ่ะ เอา 50:50 ไปเลย ตอบให้ไว เวลาจะหมดแล้ววว!",
        "หึๆ ข้อนี้คนออกข้อสอบวางกับดักไว้เนียนมาก โชคดีที่เรียกพี่เหมียวทัน ตัดทิ้ง 2 ตัวให้แล้ว!",
        "ไม่ต้องทำหน้างง! ตัดช้อยส์มั่วออกให้ 2 ข้อแล้ว ที่เหลือวัดฝีมือให้แม่นเลยนะ!",
        "กระซิบข้างหูเลยนะ... 2 ข้อที่ขีดฆ่าคือตัวล่อชัดๆ รีบกดอีก 2 ข้อที่เหลือให้ทันเวลา!"
      ];
      const quip = quips[Math.floor(Math.random() * quips.length)];

      // Safe micro-clue: never reveal answer index or exact correct option string
      const rawRef = (q.legalRef || "").trim();
      const clueText = rawRef
        ? `จุดโฟกัส: ${rawRef.slice(0, 88)}`
        : `โฟกัสคีย์เวิร์ดหลักของวิชา${q.category || "ม.1"} แล้วเทียบ 2 ช้อยส์ที่เหลือ!`;

      return NextResponse.json(
        {
          ok: true,
          questionId: q.id,
          eliminatedIndices,
          quip,
          clueText,
          hintsMax: FAIR_PLAY_HINTS_MAX,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // ACTION 2: GRADE SINGLE QUESTION IN BATTLE
    // =====================================================
    if (action === "answer") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json({ ok: false, error: "เซสชันการดวลหมดอายุ กรุณาเริ่มแมตช์ใหม่" }, { status: 400 });
      }
      const questionId = Number(body.questionId);
      const selectedIndex =
        body.selectedIndex === null || body.selectedIndex === undefined
          ? null
          : Number(body.selectedIndex);
      const elapsedMs = Number(body.elapsedMs) || QUESTION_TIME_LIMIT_MS;

      const stepIdx = token.qIds.indexOf(questionId);
      if (stepIdx < 0) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" }, { status: 400 });
      }

      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }

      const isCorrect = selectedIndex !== null && selectedIndex === q.answerIndex;
      const prevCombo = Math.max(0, Math.min(4, Math.floor(Number(body.prevCombo) || 0)));
      const comboStreak = isCorrect ? prevCombo + 1 : 0;
      const comboBonus = isCorrect ? getComboBonus(comboStreak) : 0;
      const playerPoints = computeSpeedPoints(isCorrect, elapsedMs) + comboBonus;
      const oppStep = token.oppSteps[stepIdx];

      return NextResponse.json(
        {
          ok: true,
          questionId: q.id,
          isCorrect,
          answerIndex: q.answerIndex,
          playerPoints,
          comboStreak,
          comboBonus,
          opponent: {
            picked: oppStep.picked,
            correct: oppStep.correct,
            elapsedMs: oppStep.elapsedMs,
            points: oppStep.points,
          },
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // ACTION 3: FINISH BATTLE & UPDATE DIVISION RP + STUDY STREAK
    // =====================================================
    if (action === "finish") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json({ ok: false, error: "เซสชันการดวลหมดอายุ" }, { status: 400 });
      }

      const rawResults = Array.isArray(body.results)
        ? (body.results as Array<{ questionId?: number; selectedIndex?: number | null; elapsedMs?: number }>)
        : [];

      let playerScore = 0;
      let playerCorrect = 0;
      let fastestMs: number | null = null;
      let currentCombo = 0;
      let maxCombo = 0;
      let totalComboBonus = 0;
      let opponentScore = 0;
      let opponentCorrect = 0;
      let oppCurCombo = 0;
      let oppMaxCombo = 0;
      let playerTotalMs = 0;
      let oppTotalMs = 0;
      const playerTimes: number[] = [];
      const playerPointsArr: number[] = [];
      const myTimeline: Array<{ q: number; answered: boolean; correct: boolean; timedOut: boolean; points: number; elapsedMs: number }> = [];
      const oppTimeline: Array<{ q: number; answered: boolean; correct: boolean; timedOut: boolean; points: number; elapsedMs: number }> = [];

      for (let i = 0; i < token.qIds.length; i++) {
        const qId = token.qIds[i];
        const q = getQuestionById(qId);
        const oppStep = token.oppSteps[i];
        if (!q || !oppStep) continue;

        opponentScore += oppStep.points;
        oppTotalMs += oppStep.elapsedMs;
        if (oppStep.correct) {
          opponentCorrect++;
          oppCurCombo += 1;
          if (oppCurCombo > oppMaxCombo) oppMaxCombo = oppCurCombo;
        } else {
          oppCurCombo = 0;
        }
        oppTimeline.push({
          q: i + 1,
          answered: true,
          correct: Boolean(oppStep.correct),
          timedOut: false,
          points: oppStep.points || 0,
          elapsedMs: oppStep.elapsedMs || 0,
        });

        const ans = rawResults.find((r) => Number(r?.questionId) === qId);
        const sel =
          ans && ans.selectedIndex !== null && ans.selectedIndex !== undefined
            ? Number(ans.selectedIndex)
            : null;
        const elapsed = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Number(ans?.elapsedMs) || QUESTION_TIME_LIMIT_MS));
        playerTotalMs += elapsed;
        const ok = sel !== null && sel === q.answerIndex;
        if (ok) {
          currentCombo += 1;
          if (currentCombo > maxCombo) maxCombo = currentCombo;
          const bonus = getComboBonus(currentCombo);
          totalComboBonus += bonus;
          const pts = computeSpeedPoints(true, elapsed) + bonus;
          playerTimes.push(elapsed);
          playerPointsArr.push(pts);
          playerCorrect++;
          playerScore += pts;
          if (fastestMs === null || elapsed < fastestMs) fastestMs = elapsed;
          myTimeline.push({ q: i + 1, answered: true, correct: true, timedOut: false, points: pts, elapsedMs: elapsed });
        } else {
          currentCombo = 0;
          playerTimes.push(elapsed);
          playerPointsArr.push(0);
          myTimeline.push({ q: i + 1, answered: true, correct: false, timedOut: sel === null, points: 0, elapsedMs: elapsed });
        }
      }
      const totalQ = Math.max(1, token.qIds.length);
      const matchStats = {
        totalQuestions: totalQ,
        me: {
          score: playerScore,
          correct: playerCorrect,
          accuracyPct: Math.round((playerCorrect / totalQ) * 100),
          avgTimeMs: Math.round(playerTotalMs / totalQ),
          maxCombo,
          hintsUsed: Math.max(0, Math.floor(Number(body.hintsUsed) || 0)),
          timeline: myTimeline,
        },
        opponent: {
          score: opponentScore,
          correct: opponentCorrect,
          accuracyPct: Math.round((opponentCorrect / totalQ) * 100),
          avgTimeMs: Math.round(oppTotalMs / totalQ),
          maxCombo: oppMaxCombo,
          hintsUsed: 0,
          timeline: oppTimeline,
        },
      };

      const outcome: "win" | "loss" | "draw" =
        playerScore > opponentScore ? "win" : playerScore < opponentScore ? "loss" : "draw";

      const prevBattle = normalizeBattleState(profileStats, isPro);
      const matchId = token.mid || String(token.createdAt);
      if (user && prevBattle.recentMatchIds?.includes(matchId)) {
        return NextResponse.json(
          { ok: false, error: "แมตช์นี้ถูกบันทึกผลเรียบร้อยแล้วครับ" },
          { status: 409 }
        );
      }
      const prevDiv = getDivisionForRp(prevBattle.rp);

      let nextWinStreak = prevBattle.winStreak;
      let rpDelta = 0;
      let shieldTriggered = false;
      let nextShields = prevBattle.shields;

      if (outcome === "win") {
        nextWinStreak = prevBattle.winStreak + 1;
        rpDelta = nextWinStreak >= 3 ? 30 : 25;
      } else if (outcome === "draw") {
        rpDelta = 8;
      } else {
        nextWinStreak = 0;
        if (token.useShield && prevBattle.shields > 0) {
          rpDelta = 0;
          shieldTriggered = true;
          nextShields = prevBattle.shields - 1;
        } else {
          rpDelta = -10;
        }
      }

      const nextRp = Math.max(0, prevBattle.rp + rpDelta);

      const nextQuests: BattleQuestsState = {
        ...prevBattle.quests,
        date: getThaiDateKey(),
        played: prevBattle.quests.played + 1,
        fastCorrect: prevBattle.quests.fastCorrect + (fastestMs !== null && fastestMs <= 5000 ? 1 : 0),
        wins: prevBattle.quests.wins + (outcome === "win" ? 1 : 0),
      };

      let finalBattle: BattleProfileState = {
        ...prevBattle,
        rp: nextRp,
        wins: prevBattle.wins + (outcome === "win" ? 1 : 0),
        losses: prevBattle.losses + (outcome === "loss" ? 1 : 0),
        draws: prevBattle.draws + (outcome === "draw" ? 1 : 0),
        winStreak: nextWinStreak,
        bestStreak: Math.max(prevBattle.bestStreak, nextWinStreak),
        shields: nextShields,
        quests: nextQuests,
        recentMatchIds: [...(prevBattle.recentMatchIds || []), matchId].slice(-20),
      };

      let streakUpdate: {
        streak: number;
        changed: boolean;
        studiedToday: boolean;
        milestonesClaimed: number[];
        nextMilestone: { days: number; rpBonus: number; shieldBonus: number; label: string } | null;
        reward: { days: number; rpBonus: number; shieldBonus: number; message: string } | null;
      } | null = null;

      if (user) {
        const baseFinishStats = {
          ...profileStats,
          answered: (Number(profileStats.answered) || 0) + token.qIds.length,
          correct: (Number(profileStats.correct) || 0) + playerCorrect,
          battle: finalBattle,
        };
        const streakRes = applyDailyStudyStreak(baseFinishStats, getThaiDateKey());
        streakUpdate = {
          streak: streakRes.streak,
          changed: streakRes.changed,
          studiedToday: streakRes.studiedToday,
          milestonesClaimed: streakRes.milestonesClaimed,
          nextMilestone: streakRes.nextMilestone,
          reward: streakRes.reward,
        };
        const nextStats = streakRes.nextStats;
        // Reflect any Study Streak milestone RP/Shield bonus in finalBattle cleanly
        if (nextStats.battle && typeof nextStats.battle === "object") {
          const sb = nextStats.battle as Record<string, unknown>;
          finalBattle = {
            ...finalBattle,
            rp: Math.max(0, Math.floor(Number(sb.rp) || finalBattle.rp)),
            shields: Math.max(0, Math.floor(Number(sb.shields) || finalBattle.shields)),
          };
        }
        const dbWriter = getM1ProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("m1pro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("m1pro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "นักเรียนเตรียมสอบ ม.1",
              stats_json: nextStats,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
        }
      }

      const nextDiv = getDivisionForRp(finalBattle.rp);
      const promoted = nextDiv.div < prevDiv.div;

      const rawPlayerName = String(
        body.playerName ||
          (user?.user_metadata?.full_name as string | undefined) ||
          "นักดวล ม.1"
      )
        .replace(" (คุณเอง)", "")
        .trim()
        .slice(0, 18);

      const challengeCode = signChallengeCode({
        n: rawPlayerName || "นักดวล ม.1",
        d: nextDiv.div,
        q: token.qIds,
        t: playerTimes,
        p: playerPointsArr,
        s: playerScore,
        ts: Math.floor(Date.now() / 1000),
      });

      return NextResponse.json(
        {
          ok: true,
          outcome,
          playerScore,
          playerCorrect,
          fastestMs,
          maxCombo,
          totalComboBonus,
          opponentScore,
          opponentCorrect,
          rpDelta,
          shieldTriggered,
          promoted,
          prevDiv,
          streakUpdate,
          nextDiv,
          challengeCode,
          matchStats,
          battle: {
            ...finalBattle,
            ticketsLeft: isPro ? 999 : Math.max(0, FREE_DAILY_TICKETS - finalBattle.ticketsUsed),
            ticketsMax: FREE_DAILY_TICKETS,
            division: nextDiv,
          },
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // =====================================================
    // ACTION 4: CLAIM DAILY BATTLE QUEST REWARD
    // =====================================================
    if (action === "claim_quest") {
      const questId = String(body.questId || "").trim();
      const validQuests: Record<string, { check: (q: BattleQuestsState) => boolean; rp: number; shields: number; label: string }> = {
        play1: { check: (q) => q.played >= 1, rp: 10, shields: 0, label: "+10 RP โบนัส" },
        fast1: { check: (q) => q.fastCorrect >= 1, rp: 15, shields: 0, label: "+15 RP โบนัส" },
        win2: { check: (q) => q.wins >= 2, rp: 0, shields: 1, label: "🛡️ โล่กันตกฟรี +1 ใบ" },
      };
      const def = validQuests[questId];
      if (!def) {
        return NextResponse.json({ ok: false, error: "ไม่พบภารกิจที่เลือก" }, { status: 400 });
      }

      const prevBattle = normalizeBattleState(profileStats, isPro);
      if (user) {
        if (!def.check(prevBattle.quests)) {
          return NextResponse.json({ ok: false, error: "ภารกิจนี้ยังไม่ครบเงื่อนไขครับ" }, { status: 400 });
        }
        if (prevBattle.quests.claimed.includes(questId)) {
          return NextResponse.json({ ok: false, error: "คุณรับรางวัลภารกิจนี้ไปแล้ววันนี้" }, { status: 400 });
        }

        const nextRp = prevBattle.rp + def.rp;
        const nextShields = prevBattle.shields + def.shields;
        const nextBattle: BattleProfileState = {
          ...prevBattle,
          rp: nextRp,
          shields: nextShields,
          quests: {
            ...prevBattle.quests,
            claimed: [...prevBattle.quests.claimed, questId],
          },
        };
        const nextStats = { ...profileStats, battle: nextBattle };
        const dbWriter = getM1ProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("m1pro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("m1pro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "นักเรียนเตรียมสอบ ม.1",
              stats_json: nextStats,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
        }

        const nextDiv = getDivisionForRp(nextRp);
        return NextResponse.json(
          {
            ok: true,
            questId,
            rewardText: def.label,
            battle: {
              ...nextBattle,
              ticketsLeft: isPro ? 999 : Math.max(0, FREE_DAILY_TICKETS - nextBattle.ticketsUsed),
              ticketsMax: FREE_DAILY_TICKETS,
              division: nextDiv,
            },
          },
          { headers: { "Cache-Control": "no-store" } }
        );
      }

      // Guest mode returns reward metadata cleanly so client updates local quest state
      return NextResponse.json(
        { ok: true, guest: true, questId, rpReward: def.rp, shieldReward: def.shields, rewardText: def.label },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json({ ok: false, error: "action ไม่ถูกต้อง" }, { status: 400 });
  } catch (err) {
    console.error("[M1Pro Battle POST] Error:", err);
    return NextResponse.json({ ok: false, error: "เกิดข้อผิดพลาดในระบบ Battle" }, { status: 500 });
  }
}
