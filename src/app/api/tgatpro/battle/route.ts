import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type TGATProQuestion,
} from "@/data/tgatpro/questions";
import {
  DEFAULT_STARTER_TIME_BOOSTS,
  NO_STORE_HEADERS,
  STUDY_CORRECT_PER_TIME_BOOST,
  applyDailyStudyStreak,
  getMaxTimeBoosts,
  getThaiDateKey,
  getThaiWeekKey,
  isProActive,
} from "@/utils/tgatpro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const FREE_DAILY_TICKETS = 3;
const BATTLE_QUESTION_COUNT = 5;
const QUESTION_TIME_LIMIT_MS = 30_000;
const TIME_BOOST_EXTRA_MS = 10_000;
const TIME_BOOST_MAX_PER_MATCH = 2;
const FAIR_PLAY_HINTS_MAX = 1;
const FAIR_PLAY_POLLS_MAX = 1;
const FINAL_ROUND_MULTIPLIER = 2;
const GIANT_KILLER_RP_BONUS = 5;

export interface DivisionInfo {
  div: number;
  name: string;
  tier: string;
  minRp: number;
  nextRp: number | null;
  color: string;
}

const DIVISIONS: DivisionInfo[] = [
  { div: 5, name: "Division 5", tier: "น้องใหม่ TCAS (Bronze)", minRp: 0, nextRp: 120, color: "#B45309" },
  { div: 4, name: "Division 4", tier: "สายปั่น TGAT (Silver)", minRp: 120, nextRp: 260, color: "#475569" },
  { div: 3, name: "Division 3", tier: "ตัวตึง 70+ (Gold)", minRp: 260, nextRp: 450, color: "#D97706" },
  { div: 2, name: "Division 2", tier: "ว่าที่นิสิตตัวท็อป (Diamond)", minRp: 450, nextRp: 700, color: "#C2410C" },
  { div: 1, name: "Division 1", tier: "Grandmaster TGAT 90+", minRp: 700, nextRp: null, color: "#9A3412" },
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
  timeBoosts: number;
  studyProgress: number;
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
    timeBoosts:
      typeof b.timeBoosts === "number" && Number.isFinite(b.timeBoosts)
        ? Math.max(0, Math.floor(b.timeBoosts))
        : DEFAULT_STARTER_TIME_BOOSTS,
    studyProgress:
      typeof b.studyProgress === "number" && Number.isFinite(b.studyProgress)
        ? Math.max(
            0,
            Math.min(
              STUDY_CORRECT_PER_TIME_BOOST - 1,
              Math.floor(b.studyProgress)
            )
          )
        : 0,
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
  isGuestTrial?: boolean;
  qIds: number[];
  oppName: string;
  oppDiv: number;
  oppAvatar: string;
  oppSteps: OpponentStep[];
  useShield: boolean;
  createdAt: number;
}

let ephemeralBattleDevSecret: string | null = null;

function getSigningKey(): Buffer {
  const seed =
    process.env.TGATPRO_QUOTA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LINE_LOGIN_CHANNEL_SECRET;

  if (!seed) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing TGATPRO_QUOTA_SECRET in production environment");
    }
    if (!ephemeralBattleDevSecret) {
      ephemeralBattleDevSecret = crypto.randomBytes(32).toString("hex");
    }
    return crypto
      .createHash("sha256")
      .update(`tgatpro-battle-v2:${ephemeralBattleDevSecret}`)
      .digest();
  }
  return crypto.createHash("sha256").update(`tgatpro-battle-v2:${seed}`).digest();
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

interface TimeBoostReceiptPayload {
  mid: string;
  qId: number;
  extraMs: number;
}

function signTimeBoostReceipt(payload: TimeBoostReceiptPayload): string {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(`tb:${b64}`)
    .digest("base64url");
  return `${b64}.${sig}`;
}

function verifyTimeBoostReceipt(
  receipt: unknown,
  expectedMid: string,
  expectedQId: number
): number {
  if (typeof receipt !== "string" || !receipt.includes(".")) return 0;
  const idx = receipt.lastIndexOf(".");
  const b64 = receipt.slice(0, idx);
  const sig = receipt.slice(idx + 1);
  if (!b64 || !sig) return 0;
  const expected = crypto
    .createHmac("sha256", getSigningKey())
    .update(`tb:${b64}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return 0;
  try {
    const parsed = JSON.parse(
      Buffer.from(b64, "base64url").toString("utf8")
    ) as TimeBoostReceiptPayload;
    if (parsed.mid !== expectedMid || Number(parsed.qId) !== expectedQId) return 0;
    return Math.max(
      0,
      Math.min(TIME_BOOST_EXTRA_MS, Math.floor(Number(parsed.extraMs) || 0))
    );
  } catch {
    return 0;
  }
}

interface ChallengePayload {
  n: string;
  d: number;
  q: number[];
  t: number[];
  p: number[];
  s: number;
  ts: number;
}

function signChallengeCode(payload: ChallengePayload): string {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(`duel:${b64}`)
    .digest("base64url")
    .slice(0, 16);
  return `TGAT-${b64}.${sig}`;
}

function verifyChallengeCode(raw: string): ChallengePayload | null {
  const trimmed = String(raw || "").trim();
  const clean = trimmed.startsWith("TGAT-") ? trimmed.slice(5) : trimmed;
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

function computeSpeedPoints(isCorrect: boolean, elapsedMs: number, extraTimeMs = 0): number {
  if (!isCorrect) return 0;
  const maxAllowed = QUESTION_TIME_LIMIT_MS + Math.max(0, extraTimeMs);
  if (elapsedMs > maxAllowed) return 0;
  if (elapsedMs > QUESTION_TIME_LIMIT_MS) return 500;
  const clamped = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Math.floor(elapsedMs)));
  const speedRatio = Math.max(0, 1 - clamped / QUESTION_TIME_LIMIT_MS);
  return 500 + Math.round(500 * speedRatio);
}

// 5-Tier TCAS / TGAT 1-2-3 AI Stage Bosses & Challengers
const GHOST_OPPONENTS_BY_DIV: Record<number, Array<{ name: string; avatar: string }>> = {
  5: [
    { name: "เด็กสายชิลเพิ่งเริ่มอ่าน", avatar: "😴" },
    { name: "DEK70 สายฟิตเริ่มซ้อม", avatar: "🍊" },
    { name: "น้องม.5 เล็งบัญชี-บริหาร", avatar: "📚" },
  ],
  4: [
    { name: "สาย Eng เป๊ะ TGAT1", avatar: "🌐" },
    { name: "DEK69 แม่นอนุกรม TGAT2", avatar: "🔢" },
    { name: "ตัวแทนห้องคิง เตรียมวิศวะ", avatar: "⚙️" },
  ],
  3: [
    { name: "เทพพับกล่อง TGAT2", avatar: "🧊" },
    { name: "DEK69 สายสปีด 50 วิ/ข้อ", avatar: "⚡" },
    { name: "ท็อปสายศิลป์ อังกฤษ 90+", avatar: "🏅" },
  ],
  2: [
    { name: "ตัวตึงช้อยส์ 1.0 TGAT3", avatar: "💼" },
    { name: "ว่าที่นิสิตแพทย์ กสพท.", avatar: "🩺" },
    { name: "ท็อปคะแนน TGAT รวม 85+", avatar: "💎" },
  ],
  1: [
    { name: "พี่ส้มจี๊ด ท็อปประเทศ TCAS", avatar: "🍊" },
    { name: "อันดับ 1 ทำเนียบ TGATPro", avatar: "👑" },
    { name: "แชมป์ TGAT 90+ ระดับประเทศ", avatar: "🌟" },
  ],
};

function selectQuestionsByDivision(pool: readonly TGATProQuestion[], playerDiv: number): TGATProQuestion[] {
  const trapPool = shuffleCopy(pool.filter((q) => Boolean(q.isTrap)));
  const normalPool = shuffleCopy(pool.filter((q) => !q.isTrap));

  const trapTargetByDiv: Record<number, number> = {
    5: 1,
    4: 2,
    3: 3,
    2: 4,
    1: 5,
  };
  const trapTarget = trapTargetByDiv[playerDiv] ?? 1;

  const picked: TGATProQuestion[] = [];
  const usedIds = new Set<number>();
  const takeFrom = (src: TGATProQuestion[], count: number) => {
    for (const q of src) {
      if (count <= 0) break;
      if (usedIds.has(q.id)) continue;
      picked.push(q);
      usedIds.add(q.id);
      count--;
    }
  };

  takeFrom(trapPool, trapTarget);
  const normalsNeeded = Math.max(0, BATTLE_QUESTION_COUNT - picked.length);
  takeFrom(normalPool, normalsNeeded);

  if (picked.length < BATTLE_QUESTION_COUNT) {
    takeFrom(shuffleCopy(pool), BATTLE_QUESTION_COUNT - picked.length);
  }

  let finalQ: TGATProQuestion | null = null;
  const trapIdx = picked.findIndex((q) => q.isTrap);
  if (trapIdx >= 0) {
    finalQ = picked.splice(trapIdx, 1)[0];
  }
  const front = shuffleCopy(picked);
  if (finalQ) front.push(finalQ);
  return front.slice(0, BATTLE_QUESTION_COUNT);
}

function buildGhostOpponent(playerDiv: number, qs: TGATProQuestion[]) {
  const oppDiv = Math.max(1, Math.min(5, playerDiv + (Math.random() < 0.25 ? -1 : 0)));
  const roster = GHOST_OPPONENTS_BY_DIV[oppDiv] || GHOST_OPPONENTS_BY_DIV[5];
  const pick = roster[Math.floor(Math.random() * roster.length)];

  const aiProfileByDiv: Record<number, { acc: number; minMs: number; maxMs: number }> = {
    5: { acc: 0.55, minMs: 8500, maxMs: 24000 },
    4: { acc: 0.64, minMs: 7000, maxMs: 20500 },
    3: { acc: 0.73, minMs: 5800, maxMs: 17500 },
    2: { acc: 0.82, minMs: 4600, maxMs: 14500 },
    1: { acc: 0.90, minMs: 3600, maxMs: 11500 },
  };
  const aiCfg = aiProfileByDiv[oppDiv] ?? aiProfileByDiv[5];

  let oppCombo = 0;
  const steps: OpponentStep[] = qs.map((q, idx) => {
    const correct = Math.random() < aiCfg.acc;
    let picked = q.answerIndex;
    if (!correct) {
      const wrongChoices = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
      picked = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
    }
    const elapsedMs = Math.floor(aiCfg.minMs + Math.random() * (aiCfg.maxMs - aiCfg.minMs));
    let points = 0;
    if (correct) {
      oppCombo += 1;
      const mult = idx === qs.length - 1 ? FINAL_ROUND_MULTIPLIER : 1;
      points = (computeSpeedPoints(true, elapsedMs) + getComboBonus(oppCombo)) * mult;
    } else {
      oppCombo = 0;
    }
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

function getPoolBySubject(subject: string): readonly TGATProQuestion[] {
  switch (subject) {
    case "tgat1_english":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "TGAT1 การสื่อสารภาษาอังกฤษ"
      );
    case "tgat2_critical_logical":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "TGAT2 การคิดอย่างมีเหตุผล"
      );
    case "tgat3_future_workforce":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "TGAT3 สมรรถนะการทำงาน"
      );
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
      return NextResponse.json(
        {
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
            timeBoosts: 0,
            maxTimeBoosts: getMaxTimeBoosts(false),
            studyProgress: 0,
            studyTarget: STUDY_CORRECT_PER_TIME_BOOST,
            division: divInfo,
          },
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    const { data: profile } = await supabase
      .from("tgatpro_profiles")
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
          maxTimeBoosts: getMaxTimeBoosts(isPro),
          studyTarget: STUDY_CORRECT_PER_TIME_BOOST,
          division: divInfo,
        },
      },
      { headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[TGATPro Battle GET] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดข้อมูลสนามประลองได้" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "คำขอไม่ถูกต้อง" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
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
        .from("tgatpro_profiles")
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
    // ACTION 0: PREVIEW FRIEND CHALLENGE CODE (?duel=TGAT-...)
    // =====================================================
    if (action === "preview_challenge") {
      const ch = verifyChallengeCode(String(body.challengeCode || ""));
      if (!ch) {
        return NextResponse.json(
          { ok: false, error: "รหัสท้าดวลไม่ถูกต้องหรือหมดอายุแล้วครับ" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const qs = ch.q.map((id) => getQuestionById(id)).filter((x): x is TGATProQuestion => Boolean(x));
      if (qs.length < BATTLE_QUESTION_COUNT) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบชุดข้อสอบในคำท้าดวลนี้" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }
      const cats = Array.from(new Set(qs.map((q) => q.category)));
      const subjectLabel = cats.length === 1 ? cats[0] : "รวม 3 พาร์ท TGAT 1-2-3 (TCAS)";
      const correctCount = ch.p.filter((pts) => pts > 0).length;

      return NextResponse.json(
        {
          ok: true,
          challenger: {
            name: ch.n || "น้องเตรียมสอบ TCAS",
            div: ch.d || 5,
            score: ch.s || 0,
            correctCount,
            subjectLabel,
          },
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 1: START 1v1 RANKED BATTLE MATCH (OR GUEST TRIAL 3 FREE Qs)
    // =====================================================
    if (action === "start") {
      const subject = String(body.subject || "all").trim();
      const wantShield = Boolean(body.useShield);
      const rawChallengeCode = String(body.challengeCode || "").trim();
      const wantGuestTrial = Boolean(body.guestTrial) && !rawChallengeCode;

      if (!user) {
        if (wantGuestTrial) {
          const pool = getPoolBySubject(subject);
          const selected = selectQuestionsByDivision(pool, 5).slice(0, 3);
          if (selected.length < 3) {
            return NextResponse.json(
              { ok: false, error: "คลังข้อสอบในพาร์ทนี้ไม่เพียงพอ" },
              { status: 500, headers: RESPONSE_HEADERS }
            );
          }
          const opponentInfo = buildGhostOpponent(5, selected);
          const tokenPayload: MatchTokenPayload = {
            mid: crypto.randomUUID(),
            uid: "guest_trial",
            isGuestTrial: true,
            qIds: selected.map((q) => q.id),
            oppName: opponentInfo.name,
            oppDiv: opponentInfo.div,
            oppAvatar: opponentInfo.avatar,
            oppSteps: opponentInfo.steps,
            useShield: false,
            createdAt: Date.now(),
          };
          const matchToken = signMatchToken(tokenPayload);
          return NextResponse.json(
            {
              ok: true,
              isGuestTrial: true,
              serverNow: Date.now(),
              autoAdvanceMs: 6000,
              matchToken,
              timeLimitMs: QUESTION_TIME_LIMIT_MS,
              timeBoostExtraMs: TIME_BOOST_EXTRA_MS,
              timeBoostMaxPerMatch: 1,
              timeBoostsBag: 0,
              maxTimeBoosts: getMaxTimeBoosts(false),
              finalRoundMultiplier: FINAL_ROUND_MULTIPLIER,
              useShield: false,
              hintsMax: FAIR_PLAY_HINTS_MAX,
              pollsMax: FAIR_PLAY_POLLS_MAX,
              opponent: {
                name: opponentInfo.name,
                avatar: opponentInfo.avatar,
                div: opponentInfo.div,
                tier: opponentInfo.tier,
                isFriendChallenge: false,
                answerTimesMs: opponentInfo.steps.map((s) => s.elapsedMs),
              },
              questions: selected.map(stripAnswer),
            },
            { headers: RESPONSE_HEADERS }
          );
        }
        return NextResponse.json(
          {
            ok: false,
            code: "AUTH_REQUIRED",
            error: "โหมดประลอง 1v1 ไต่แรงก์ Division สงวนสิทธิ์สำหรับสมาชิกที่เข้าสู่ระบบฟรี (LINE / Google) ครับ",
          },
          { status: 401, headers: RESPONSE_HEADERS }
        );
      }
      const battleState = normalizeBattleState(profileStats, isPro);

      if (!isPro && battleState.ticketsUsed >= FREE_DAILY_TICKETS) {
        return NextResponse.json(
          {
            ok: false,
            code: "BATTLE_TICKETS_EXHAUSTED",
            error: "สิทธิ์ประลอง 1v1 ฟรีครบ 3 แมตช์วันนี้แล้ว อัปเกรด TGATPro PRO เพื่อประลองไต่แรงก์ไม่อั้นพร้อมโล่ป้องกันแรงก์ 3 ใบ/สัปดาห์ครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      let selected: TGATProQuestion[] = [];
      let opponentInfo: {
        name: string;
        avatar: string;
        div: number;
        tier: string;
        steps: OpponentStep[];
        isFriendChallenge?: boolean;
      };

      if (rawChallengeCode) {
        const ch = verifyChallengeCode(rawChallengeCode);
        if (!ch) {
          return NextResponse.json(
            { ok: false, error: "รหัสท้าดวลจากเพื่อนไม่ถูกต้องหรือหมดอายุแล้ว" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }
        selected = ch.q.map((id) => getQuestionById(id)).filter((x): x is TGATProQuestion => Boolean(x));
        if (selected.length < BATTLE_QUESTION_COUNT) {
          return NextResponse.json(
            { ok: false, error: "ไม่พบชุดข้อสอบในคำท้าดวลนี้" },
            { status: 404, headers: RESPONSE_HEADERS }
          );
        }
        const friendSteps: OpponentStep[] = selected.map((q, i) => {
          const pts = Math.max(0, Math.min(2400, Number(ch.p[i]) || 0));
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
          name: ch.n || "เพื่อนร่วมสนามสอบ TCAS",
          avatar: "🤝",
          div: friendDiv,
          tier: getDivisionForRp(DIVISIONS.find((d) => d.div === friendDiv)?.minRp ?? 0).tier,
          steps: friendSteps,
          isFriendChallenge: true,
        };
      } else {
        const pool = getPoolBySubject(subject);
        const playerDiv = getDivisionForRp(battleState.rp).div;
        selected = selectQuestionsByDivision(pool, playerDiv);
        if (selected.length < BATTLE_QUESTION_COUNT) {
          return NextResponse.json(
            { ok: false, error: "คลังข้อสอบในพาร์ทนี้ไม่เพียงพอ" },
            { status: 500, headers: RESPONSE_HEADERS }
          );
        }
        opponentInfo = buildGhostOpponent(playerDiv, selected);
      }

      const actualUseShield = wantShield && battleState.shields > 0;

      const tokenPayload: MatchTokenPayload = {
        mid: crypto.randomUUID(),
        uid: user.id,
        qIds: selected.map((q) => q.id),
        oppName: opponentInfo.name,
        oppDiv: opponentInfo.div,
        oppAvatar: opponentInfo.avatar,
        oppSteps: opponentInfo.steps,
        useShield: actualUseShield,
        createdAt: Date.now(),
      };
      const matchToken = signMatchToken(tokenPayload);

      if (!isPro) {
        const nextBattle: BattleProfileState = {
          ...battleState,
          ticketsUsed: battleState.ticketsUsed + 1,
        };
        const nextStats = { ...profileStats, battle: nextBattle };
        const dbWriter = getTGATProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("tgatpro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("tgatpro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "น้องเตรียมสอบ TCAS",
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
          autoAdvanceMs: 6000,
          matchToken,
          timeLimitMs: QUESTION_TIME_LIMIT_MS,
          timeBoostExtraMs: TIME_BOOST_EXTRA_MS,
          timeBoostMaxPerMatch: TIME_BOOST_MAX_PER_MATCH,
          timeBoostsBag: battleState.timeBoosts,
          maxTimeBoosts: getMaxTimeBoosts(isPro),
          finalRoundMultiplier: FINAL_ROUND_MULTIPLIER,
          useShield: actualUseShield,
          hintsMax: FAIR_PLAY_HINTS_MAX,
          pollsMax: FAIR_PLAY_POLLS_MAX,
          opponent: {
            name: opponentInfo.name,
            avatar: opponentInfo.avatar,
            div: opponentInfo.div,
            tier: opponentInfo.tier,
            isFriendChallenge: Boolean(opponentInfo.isFriendChallenge),
            answerTimesMs: opponentInfo.steps.map((s) => s.elapsedMs),
          },
          questions: selected.map(stripAnswer),
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 1.5: P'SOMJEED AI 50:50 HINT (ZERO LEAK)
    // =====================================================
    if (action === "hint") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "เซสชันการประลองหมดอายุ กรุณาเริ่มแมตช์ใหม่" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const questionId = Number(body.questionId);
      if (!token.qIds.includes(questionId)) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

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
        "พี่ส้มจี๊ดตัดช้อยส์หลอกออกให้ 2 ข้อแล้วน้อง! เหลือ 2 ตัวเลือกสำคัญ จับคีย์เวิร์ดให้แม่นแล้วกดเลย!",
        "ข้อนี้ช้อยส์หลอกเนียนมาก พี่ตัดตัวลวงออก 2 ตัวให้แล้วครับ เทียบความต่างของ 2 ข้อที่เหลือแล้วลุยเลย!",
        "ใช้ตัวช่วย 50:50 เรียบร้อย! ดูบริบทในโจทย์ TGAT ให้ชัดก่อนหมดเวลานะน้อง!",
        "พี่ส้มจี๊ดคัดตัวลวงออกให้ 2 ข้อแล้วครับ เลือกช้อยส์ที่ตรงประเด็นและได้คะแนนเต็มที่สุดเลย!",
      ];
      const quip = quips[hintSeed[1] % quips.length];

      const rawRef = (q.legalRef || "").trim();
      const clueText = rawRef
        ? `แนวข้อสอบจุดโฟกัส: ${rawRef.slice(0, 96)}`
        : `โฟกัสคีย์เวิร์ดหลักของพาร์ท ${q.category || "TGAT 1-2-3"} แล้วเทียบ 2 ตัวเลือกที่เหลือครับ`;

      return NextResponse.json(
        {
          ok: true,
          questionId: q.id,
          eliminatedIndices,
          quip,
          clueText,
          hintsMax: FAIR_PLAY_HINTS_MAX,
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 1.6: HOURGLASS TIME BOOST (+10s, STUDY-TO-EARN)
    // =====================================================
    if (action === "use_time_boost") {
      if (!user) {
        return NextResponse.json(
          { ok: false, error: "กรุณาเข้าสู่ระบบเพื่อใช้นาฬิกาทรายครับ" },
          { status: 401, headers: RESPONSE_HEADERS }
        );
      }
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "เซสชันการประลองหมดอายุ กรุณาเริ่มแมตช์ใหม่" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const questionId = Number(body.questionId);
      if (!token.qIds.includes(questionId)) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const prevBattle = normalizeBattleState(profileStats, isPro);
      if (prevBattle.timeBoosts <= 0) {
        return NextResponse.json(
          {
            ok: false,
            code: "NO_TIME_BOOSTS",
            error: "⏳ นาฬิกาทรายหมดแล้ว! ซ้อมตอบถูกสะสม 5 ข้อในโหมดฝึกข้อสอบเพื่อรับเพิ่มฟรี 1 ชิ้นครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      const nextTimeBoosts = Math.max(0, prevBattle.timeBoosts - 1);
      const nextBattle: BattleProfileState = {
        ...prevBattle,
        timeBoosts: nextTimeBoosts,
      };
      const nextStats = { ...profileStats, battle: nextBattle };
      const dbWriter = getTGATProAdminWriter(supabase);
      if (hasProfileRow) {
        await dbWriter
          .from("tgatpro_profiles")
          .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
          .eq("user_id", user.id);
      } else {
        await dbWriter.from("tgatpro_profiles").upsert(
          {
            user_id: user.id,
            display_name:
              (user.user_metadata?.full_name as string | undefined) || "น้องเตรียมสอบ TCAS",
            stats_json: nextStats,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );
      }

      const mid = token.mid || String(token.createdAt);
      const boostReceipt = signTimeBoostReceipt({
        mid,
        qId: questionId,
        extraMs: TIME_BOOST_EXTRA_MS,
      });

      return NextResponse.json(
        {
          ok: true,
          questionId,
          extraMs: TIME_BOOST_EXTRA_MS,
          timeBoostsLeft: nextTimeBoosts,
          maxTimeBoosts: getMaxTimeBoosts(isPro),
          boostReceipt,
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 1.7: AUDIENCE POLL (โพลล์เพื่อนร่วมสอบ TCAS)
    // =====================================================
    if (action === "audience_poll") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "เซสชันการประลองหมดอายุ กรุณาเริ่มแมตช์ใหม่" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const questionId = Number(body.questionId);
      if (!token.qIds.includes(questionId)) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

      const seed = crypto
        .createHmac("sha256", getSigningKey())
        .update(`poll:${token.mid || token.createdAt}:${q.id}`)
        .digest();

      const isHard = Boolean(q.isTrap);
      const correctPct = isHard ? 43 + (seed[0] % 15) : 56 + (seed[0] % 17);
      const remaining = 100 - correctPct;

      const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
      const distractorPos = seed[1] % wrongIndices.length;
      const decoyIdx = wrongIndices[distractorPos];
      const others = wrongIndices.filter((i) => i !== decoyIdx);

      const decoyShare = isHard
        ? Math.min(remaining - 6, Math.max(18, Math.round(remaining * (0.52 + (seed[2] % 16) / 100))))
        : Math.min(remaining - 6, Math.max(10, Math.round(remaining * (0.42 + (seed[2] % 16) / 100))));
      const tail = Math.max(2, remaining - decoyShare);
      const otherA = Math.max(1, Math.round(tail * (0.4 + (seed[3] % 25) / 100)));
      const otherB = Math.max(1, tail - otherA);

      const percentages = [0, 0, 0, 0];
      percentages[q.answerIndex] = correctPct;
      percentages[decoyIdx] = decoyShare;
      percentages[others[0]] = otherA;
      percentages[others[1]] = otherB;
      const sum = percentages.reduce((a, b) => a + b, 0);
      if (sum !== 100) {
        percentages[q.answerIndex] += 100 - sum;
      }

      const sampleSize = 220 + (seed[4] % 380);
      const note = isHard
        ? `ผลโหวตเพื่อน DEK69-71 จำนวน ${sampleSize} คน (ข้อนี้ช้อยส์หลอกใกล้เคียง เช็กให้ชัวร์ก่อนกดนะ!)`
        : `ผลโหวตเพื่อนร่วมสอบ TCAS ในระบบ TGATPro จำนวน ${sampleSize} คน`;

      return NextResponse.json(
        {
          ok: true,
          questionId: q.id,
          percentages,
          sampleSize,
          note,
          pollsMax: FAIR_PLAY_POLLS_MAX,
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 2: GRADE SINGLE QUESTION IN BATTLE
    // =====================================================
    if (action === "answer") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "เซสชันการประลองหมดอายุ กรุณาเริ่มแมตช์ใหม่" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const questionId = Number(body.questionId);
      const selectedIndex =
        body.selectedIndex === null || body.selectedIndex === undefined
          ? null
          : Number(body.selectedIndex);
      const elapsedMs = Number(body.elapsedMs) || QUESTION_TIME_LIMIT_MS;

      const stepIdx = token.qIds.indexOf(questionId);
      if (stepIdx < 0) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบในแมตช์นี้" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const q = getQuestionById(questionId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

      const isCorrect = selectedIndex !== null && selectedIndex === q.answerIndex;
      const prevCombo = Math.max(0, Math.min(4, Math.floor(Number(body.prevCombo) || 0)));
      const comboStreak = isCorrect ? prevCombo + 1 : 0;
      const comboBonus = isCorrect ? getComboBonus(comboStreak) : 0;
      const mid = token.mid || String(token.createdAt);
      const extraMs = verifyTimeBoostReceipt(body.boostReceipt, mid, q.id);
      const isFinalRound = stepIdx === token.qIds.length - 1;
      const roundMultiplier = isFinalRound ? FINAL_ROUND_MULTIPLIER : 1;
      const basePts = computeSpeedPoints(isCorrect, elapsedMs, extraMs);
      const playerPoints = isCorrect && basePts > 0 ? (basePts + comboBonus) * roundMultiplier : 0;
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
          isFinalRound,
          roundMultiplier,
          usedTimeBoost: extraMs > 0,
          opponent: {
            picked: oppStep.picked,
            correct: oppStep.correct,
            elapsedMs: oppStep.elapsedMs,
            points: oppStep.points,
          },
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 3: FINISH BATTLE & UPDATE DIVISION RP
    // =====================================================
    if (action === "finish") {
      const token = verifyMatchToken(String(body.matchToken || ""));
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "เซสชันการประลองหมดอายุ" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const rawResults = Array.isArray(body.results)
        ? (body.results as Array<{ questionId?: number; selectedIndex?: number | null; elapsedMs?: number; boostReceipt?: string | null }>)
        : [];
      const tokenMid = token.mid || String(token.createdAt);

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
      const reviewItems: Array<{
        index: number;
        questionId: number;
        category: string;
        subject: string;
        question: string;
        options: [string, string, string, string];
        picked: number | null;
        answerIndex: number;
        isCorrect: boolean;
        points: number;
        elapsedMs: number;
        legalRef: string;
        aiExplanation: TGATProQuestion["aiExplanation"];
      }> = [];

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
        const extraMs = verifyTimeBoostReceipt(ans?.boostReceipt, tokenMid, qId);
        const maxAllowedMs = QUESTION_TIME_LIMIT_MS + extraMs;
        const elapsed = Math.max(400, Math.min(maxAllowedMs, Number(ans?.elapsedMs) || maxAllowedMs));
        playerTotalMs += elapsed;
        const ok = sel !== null && sel === q.answerIndex;
        const isFinalRound = i === token.qIds.length - 1;
        const roundMult = isFinalRound ? FINAL_ROUND_MULTIPLIER : 1;
        let roundPts = 0;
        if (ok) {
          currentCombo += 1;
          if (currentCombo > maxCombo) maxCombo = currentCombo;
          const bonus = getComboBonus(currentCombo);
          totalComboBonus += bonus * roundMult;
          const basePts = computeSpeedPoints(true, elapsed, extraMs);
          roundPts = basePts > 0 ? (basePts + bonus) * roundMult : 0;
          playerTimes.push(elapsed);
          playerPointsArr.push(roundPts);
          playerCorrect++;
          playerScore += roundPts;
          if (fastestMs === null || elapsed < fastestMs) fastestMs = elapsed;
          myTimeline.push({ q: i + 1, answered: true, correct: true, timedOut: false, points: roundPts, elapsedMs: elapsed });
        } else {
          currentCombo = 0;
          playerTimes.push(elapsed);
          playerPointsArr.push(0);
          myTimeline.push({ q: i + 1, answered: true, correct: false, timedOut: sel === null, points: 0, elapsedMs: elapsed });
        }

        reviewItems.push({
          index: i + 1,
          questionId: q.id,
          category: q.category,
          subject: q.subject,
          question: q.question,
          options: q.options,
          picked: sel,
          answerIndex: q.answerIndex,
          isCorrect: ok,
          points: roundPts,
          elapsedMs: elapsed,
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
        });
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
          { status: 409, headers: RESPONSE_HEADERS }
        );
      }
      const prevDiv = getDivisionForRp(prevBattle.rp);

      let nextWinStreak = prevBattle.winStreak;
      let rpDelta = 0;
      let giantKillerBonus = 0;
      let shieldTriggered = false;
      let nextShields = prevBattle.shields;

      if (outcome === "win") {
        nextWinStreak = prevBattle.winStreak + 1;
        giantKillerBonus = token.oppDiv < prevDiv.div ? GIANT_KILLER_RP_BONUS : 0;
        rpDelta = (nextWinStreak >= 3 ? 30 : 25) + giantKillerBonus;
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
      const nextDiv = getDivisionForRp(nextRp);
      const promoted = nextDiv.div < prevDiv.div;

      const nextQuests: BattleQuestsState = {
        ...prevBattle.quests,
        date: getThaiDateKey(),
        played: prevBattle.quests.played + 1,
        fastCorrect: prevBattle.quests.fastCorrect + (fastestMs !== null && fastestMs <= 5000 ? 1 : 0),
        wins: prevBattle.quests.wins + (outcome === "win" ? 1 : 0),
      };

      const nextBattle: BattleProfileState = {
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
          battle: nextBattle,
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
        const dbWriter = getTGATProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("tgatpro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("tgatpro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "น้องเตรียมสอบ TCAS",
              stats_json: nextStats,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
        }
      }

      const rawPlayerName = String(
        body.playerName ||
          (user?.user_metadata?.full_name as string | undefined) ||
          "น้องเตรียมสอบ TCAS"
      )
        .replace(" (คุณเอง)", "")
        .trim()
        .slice(0, 18);

      const isGuestTrial = Boolean(token.isGuestTrial) || !user;
      const virtualRpEarned = isGuestTrial
        ? outcome === "win"
          ? 25
          : outcome === "draw"
            ? 10
            : 5
        : 0;

      const challengeCode =
        !isGuestTrial && token.qIds.length === BATTLE_QUESTION_COUNT
          ? signChallengeCode({
              n: rawPlayerName || "น้องเตรียมสอบ TCAS",
              d: nextDiv.div,
              q: token.qIds,
              t: playerTimes,
              p: playerPointsArr,
              s: playerScore,
              ts: Math.floor(Date.now() / 1000),
            })
          : "";

      return NextResponse.json(
        {
          ok: true,
          isGuestTrial,
          virtualRpEarned,
          outcome,
          playerScore,
          playerCorrect,
          fastestMs,
          maxCombo,
          totalComboBonus,
          opponentScore,
          opponentCorrect,
          rpDelta,
          giantKillerBonus,
          shieldTriggered,
          promoted,
          prevDiv,
          streakUpdate,
          nextDiv,
          challengeCode,
          matchStats,
          reviewItems,
          battle: {
            ...nextBattle,
            ticketsLeft: isPro ? 999 : Math.max(0, FREE_DAILY_TICKETS - nextBattle.ticketsUsed),
            ticketsMax: FREE_DAILY_TICKETS,
            maxTimeBoosts: getMaxTimeBoosts(isPro),
            studyTarget: STUDY_CORRECT_PER_TIME_BOOST,
            division: nextDiv,
          },
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // =====================================================
    // ACTION 4: CLAIM DAILY BATTLE QUEST REWARD
    // =====================================================
    if (action === "claim_quest") {
      const questId = String(body.questId || "").trim();
      const validQuests: Record<
        string,
        { check: (q: BattleQuestsState) => boolean; rp: number; shields: number; timeBoosts: number; label: string }
      > = {
        play1: { check: (q) => q.played >= 1, rp: 10, shields: 0, timeBoosts: 0, label: "+10 RP โบนัส" },
        fast1: { check: (q) => q.fastCorrect >= 1, rp: 15, shields: 0, timeBoosts: 1, label: "+15 RP + ⏳ นาฬิกาทราย +1" },
        win2: { check: (q) => q.wins >= 2, rp: 0, shields: 1, timeBoosts: 0, label: "🛡️ โล่ป้องกันแรงก์ฟรี +1 ใบ" },
      };
      const def = validQuests[questId];
      if (!def) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบภารกิจที่เลือก" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }

      const prevBattle = normalizeBattleState(profileStats, isPro);
      if (user) {
        if (!def.check(prevBattle.quests)) {
          return NextResponse.json(
            { ok: false, error: "ภารกิจนี้ยังไม่ครบเงื่อนไขครับ" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }
        if (prevBattle.quests.claimed.includes(questId)) {
          return NextResponse.json(
            { ok: false, error: "คุณรับรางวัลภารกิจนี้ไปแล้ววันนี้" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }

        const nextRp = prevBattle.rp + def.rp;
        const nextShields = prevBattle.shields + def.shields;
        const nextTimeBoosts = Math.min(getMaxTimeBoosts(isPro), prevBattle.timeBoosts + def.timeBoosts);
        const nextBattle: BattleProfileState = {
          ...prevBattle,
          rp: nextRp,
          shields: nextShields,
          timeBoosts: nextTimeBoosts,
          quests: {
            ...prevBattle.quests,
            claimed: [...prevBattle.quests.claimed, questId],
          },
        };
        const nextStats = { ...profileStats, battle: nextBattle };
        const dbWriter = getTGATProAdminWriter(supabase);
        if (hasProfileRow) {
          await dbWriter
            .from("tgatpro_profiles")
            .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        } else {
          await dbWriter.from("tgatpro_profiles").upsert(
            {
              user_id: user.id,
              display_name:
                (user.user_metadata?.full_name as string | undefined) || "น้องเตรียมสอบ TCAS",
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
              maxTimeBoosts: getMaxTimeBoosts(isPro),
              studyTarget: STUDY_CORRECT_PER_TIME_BOOST,
              division: nextDiv,
            },
          },
          { headers: RESPONSE_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: true, guest: true, questId, rpReward: def.rp, shieldReward: def.shields, rewardText: def.label },
        { headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: "action ไม่ถูกต้อง" },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[TGATPro Battle POST] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในระบบสนามประลอง" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
