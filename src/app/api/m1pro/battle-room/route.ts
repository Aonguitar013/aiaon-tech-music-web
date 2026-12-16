import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import {
  GUEST_LIVE_ROOM_MAX_MATCHES,
  readGuestQuotaCookie,
  writeGuestQuotaCookie,
} from "@/utils/m1pro/quotaCookie";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type M1Question,
} from "@/data/m1pro/questions";

export const runtime = "nodejs";

const FAIR_PLAY_MAX_HINTS = 1; // Fair Play: 1 hint per match for everyone (Guest/Free/PRO)

const DEFAULT_QUESTION_COUNT = 5;
const DEFAULT_TIME_LIMIT_SEC = 30;
const REVEAL_BUFFER_MS = 2000;        // Pre-load Fair Sync buffer
const INITIAL_VS_SPLASH_MS = 1500;    // Shared VS splash duration before Q1
const AUTO_ADVANCE_REVIEW_MS = 6000;  // 6s explanation display duration before auto-advance (with Skip button)
const ANSWER_NETWORK_GRACE_MS = 2000; // Extra network grace window for in-flight answers
const ROUND_TIMEOUT_GRACE_MS = 2500;  // Auto-resolve missing player if disconnected/tab closed
const MAX_CAS_RETRIES = 4;            // Optimistic Concurrency Control retry attempts

interface RoomMatchSettings {
  questionCount: 5 | 10 | 15;
  timeLimitSec: 20 | 30 | 45;
  difficulty: "normal" | "traps";
  allowHint: boolean;
}

interface RoundAnswerEntry {
  picked: number | null;
  elapsedMs: number;
  correct: boolean;
  points: number;
  comboStreak: number;
  comboBonus: number;
}

interface RoomHintsMap {
  host?: number[];
  guest?: number[];
}

interface RoomAnswersMap {
  _settings?: RoomMatchSettings;
  _hints?: RoomHintsMap;
  [qIdx: string]:
    | {
        host?: RoundAnswerEntry;
        guest?: RoundAnswerEntry;
      }
    | RoomMatchSettings
    | RoomHintsMap
    | undefined;
}

interface BattleRoomRow {
  room_code: string;
  status: "waiting" | "playing" | "finished";
  subject: string;
  match_seq: number;
  question_ids: number[];
  host_id: string;
  host_name: string;
  host_div: number;
  guest_id: string | null;
  guest_name: string | null;
  guest_div: number | null;
  current_q: number;
  round_started_at: string | null;
  answers_json: RoomAnswersMap | null;
  host_score: number;
  guest_score: number;
  host_rematch: boolean;
  guest_rematch: boolean;
  updated_at: string;
  expires_at: string;
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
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
      return [...CORE_QUESTIONS];
  }
}

function normalizeMatchSettings(raw: unknown): RoomMatchSettings {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const qNum = Number(obj.questionCount);
  const questionCount: 5 | 10 | 15 = qNum === 10 ? 10 : qNum === 15 ? 15 : DEFAULT_QUESTION_COUNT;
  const tNum = Number(obj.timeLimitSec);
  const timeLimitSec: 20 | 30 | 45 = tNum === 20 ? 20 : tNum === 45 ? 45 : DEFAULT_TIME_LIMIT_SEC;
  const difficulty: "normal" | "traps" = obj.difficulty === "traps" ? "traps" : "normal";
  const allowHint = obj.allowHint === false ? false : true;
  return { questionCount, timeLimitSec, difficulty, allowHint };
}

function getRoomSettings(room: BattleRoomRow): RoomMatchSettings {
  const ans = room.answers_json && typeof room.answers_json === "object" ? room.answers_json : {};
  return normalizeMatchSettings(ans._settings);
}

function getRoundEntry(
  answers: RoomAnswersMap,
  idx: number
): { host?: RoundAnswerEntry; guest?: RoundAnswerEntry } | undefined {
  const v = answers[String(idx)];
  if (!v || typeof v !== "object" || "questionCount" in v) {
    return undefined;
  }
  if (Array.isArray((v as RoomHintsMap).host) || Array.isArray((v as RoomHintsMap).guest)) {
    return undefined;
  }
  return v as { host?: RoundAnswerEntry; guest?: RoundAnswerEntry };
}

function computeServerComboBefore(
  answers: RoomAnswersMap,
  role: "host" | "guest",
  qIndex: number
): number {
  let streak = 0;
  for (let i = qIndex - 1; i >= 0; i--) {
    const r = getRoundEntry(answers, i);
    if (r?.[role]?.correct) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

function pickRandomQuestionIds(subject: string, settings: RoomMatchSettings): number[] {
  const basePool = [...getPoolBySubject(subject)];
  const shuffle = <T,>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  if (settings.difficulty === "traps") {
    const traps = shuffle(basePool.filter((q) => q.isTrap));
    if (traps.length >= settings.questionCount) {
      return traps.slice(0, settings.questionCount).map((q) => q.id);
    }
    const trapIdSet = new Set(traps.map((q) => q.id));
    const filler = shuffle(basePool.filter((q) => !trapIdSet.has(q.id)));
    return [...traps, ...filler].slice(0, settings.questionCount).map((q) => q.id);
  }

  return shuffle(basePool).slice(0, settings.questionCount).map((q) => q.id);
}

function computeSpeedPoints(isCorrect: boolean, elapsedMs: number, timeLimitMs: number): number {
  if (!isCorrect) return 0;
  const clamped = Math.max(400, Math.min(timeLimitMs, Math.floor(elapsedMs)));
  const speedRatio = Math.max(0, 1 - clamped / timeLimitMs);
  return 500 + Math.round(500 * speedRatio);
}

function getComboBonus(streak: number): number {
  if (streak <= 1) return 0;
  if (streak === 2) return 50;
  if (streak === 3) return 100;
  if (streak === 4) return 150;
  return 200;
}

function generate6DigitCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function sanitizeName(raw: unknown, fallback: string): string {
  const s = String(raw || "")
    .replace(" (คุณเอง)", "")
    .trim()
    .slice(0, 18);
  return s || fallback;
}

/**
 * Deterministic 50:50 elimination per (roomCode, matchSeq, qIndex, role)
 * so calling hint twice on the same question can never reveal extra options.
 */
function pickDeterministicEliminated(
  roomCode: string,
  matchSeq: number,
  qIndex: number,
  role: "host" | "guest",
  answerIndex: number
): number[] {
  const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== answerIndex);
  let hash = 0;
  const seed = `${roomCode}:${matchSeq}:${qIndex}:${role}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const keepIdx = hash % wrongIndices.length;
  return wrongIndices.filter((_, idx) => idx !== keepIdx).sort((a, b) => a - b);
}

/**
 * Auto-resolve the current round on the server if timeLimit + grace has passed
 * and one (or both) players disconnected or failed to submit an answer.
 * Prevents the other player from getting stuck forever.
 */
async function maybeAutoResolveTimedOutRound(
  admin: NonNullable<ReturnType<typeof getAdminClient>>,
  room: BattleRoomRow
): Promise<BattleRoomRow> {
  if (room.status !== "playing" || !room.round_started_at) return room;
  const settings = getRoomSettings(room);
  const timeLimitMs = settings.timeLimitSec * 1000;
  const revealAtMs = new Date(room.round_started_at).getTime();
  if (!Number.isFinite(revealAtMs)) return room;

  if (Date.now() <= revealAtMs + timeLimitMs + ROUND_TIMEOUT_GRACE_MS) {
    return room;
  }

  const answers: RoomAnswersMap =
    room.answers_json && typeof room.answers_json === "object"
      ? JSON.parse(JSON.stringify(room.answers_json))
      : {};
  if (!answers._settings) answers._settings = settings;

  const qIdx = room.current_q;
  const key = String(qIdx);
  const roundObj = getRoundEntry(answers, qIdx) || {};
  let changed = false;

  if (!roundObj.host) {
    roundObj.host = {
      picked: null,
      elapsedMs: timeLimitMs,
      correct: false,
      points: 0,
      comboStreak: 0,
      comboBonus: 0,
    };
    changed = true;
  }
  if (!roundObj.guest) {
    roundObj.guest = {
      picked: null,
      elapsedMs: timeLimitMs,
      correct: false,
      points: 0,
      comboStreak: 0,
      comboBonus: 0,
    };
    changed = true;
  }
  if (!changed) return room;

  answers[key] = roundObj;
  const qCount = Math.max(1, (room.question_ids || []).length || settings.questionCount);
  let hostScore = 0;
  let guestScore = 0;
  let allQuestionsFinished = true;
  for (let i = 0; i < qCount; i++) {
    const r = getRoundEntry(answers, i);
    if (r?.host) hostScore += r.host.points || 0;
    if (r?.guest) guestScore += r.guest.points || 0;
    if (!r?.host || !r?.guest) allQuestionsFinished = false;
  }

  const nextStatus: "playing" | "finished" = allQuestionsFinished ? "finished" : "playing";
  const { data: updated } = await admin
    .from("m1pro_battle_rooms")
    .update({
      answers_json: answers,
      host_score: hostScore,
      guest_score: guestScore,
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("room_code", room.room_code)
    .eq("updated_at", room.updated_at)
    .select("*")
    .maybeSingle<BattleRoomRow>();

  return updated || room;
}

function buildClientSnapshot(room: BattleRoomRow, playerId: string) {
  const role: "host" | "guest" = room.host_id === playerId ? "host" : "guest";
  const oppRole: "host" | "guest" = role === "host" ? "guest" : "host";
  const answers: RoomAnswersMap =
    room.answers_json && typeof room.answers_json === "object" ? room.answers_json : {};
  const settings = getRoomSettings(room);

  const qs = (Array.isArray(room.question_ids) ? room.question_ids : [])
    .map((id) => getQuestionById(Number(id)))
    .filter((x): x is M1Question => Boolean(x));
  const qCount = Math.max(1, qs.length || settings.questionCount);

  const curRound = getRoundEntry(answers, room.current_q) || {};
  const myRound = curRound[role] || null;
  const oppRound = curRound[oppRole] || null;
  const bothAnsweredCurrent = Boolean(myRound && oppRound);

  // Compute comprehensive Head-to-Head Match Stats & Round-by-Round Timeline on Server
  let myCorrect = 0;
  let oppCorrect = 0;
  let myTotalMs = 0;
  let myCountMs = 0;
  let oppTotalMs = 0;
  let oppCountMs = 0;
  let myCurCombo = 0;
  let myMaxCombo = 0;
  let oppCurCombo = 0;
  let oppMaxCombo = 0;

  interface TimelinePoint {
    q: number;
    answered: boolean;
    correct: boolean;
    timedOut: boolean;
    points: number;
    elapsedMs: number;
  }
  const myTimeline: TimelinePoint[] = [];
  const oppTimeline: TimelinePoint[] = [];

  for (let i = 0; i < qCount; i++) {
    const r = getRoundEntry(answers, i);
    const mine = r?.[role];
    const theirs = r?.[oppRole];

    if (mine) {
      if (mine.correct) {
        myCorrect += 1;
        myCurCombo += 1;
        if (myCurCombo > myMaxCombo) myMaxCombo = myCurCombo;
      } else {
        myCurCombo = 0;
      }
      if (Number.isFinite(mine.elapsedMs)) {
        myTotalMs += mine.elapsedMs;
        myCountMs += 1;
      }
      myTimeline.push({
        q: i + 1,
        answered: true,
        correct: Boolean(mine.correct),
        timedOut: mine.picked === null || mine.picked === undefined,
        points: mine.points || 0,
        elapsedMs: mine.elapsedMs || 0,
      });
    } else {
      myTimeline.push({ q: i + 1, answered: false, correct: false, timedOut: false, points: 0, elapsedMs: 0 });
    }

    if (theirs) {
      if (theirs.correct) {
        oppCorrect += 1;
        oppCurCombo += 1;
        if (oppCurCombo > oppMaxCombo) oppMaxCombo = oppCurCombo;
      } else {
        oppCurCombo = 0;
      }
      if (Number.isFinite(theirs.elapsedMs)) {
        oppTotalMs += theirs.elapsedMs;
        oppCountMs += 1;
      }
      oppTimeline.push({
        q: i + 1,
        answered: true,
        correct: Boolean(theirs.correct),
        timedOut: theirs.picked === null || theirs.picked === undefined,
        points: theirs.points || 0,
        elapsedMs: theirs.elapsedMs || 0,
      });
    } else {
      oppTimeline.push({ q: i + 1, answered: false, correct: false, timedOut: false, points: 0, elapsedMs: 0 });
    }
  }

  const serverNow = Date.now();
  const revealAt = room.round_started_at
    ? new Date(room.round_started_at).getTime()
    : serverNow;

  // Only expose current question's explanation AFTER this player has answered (or both timed out)
  const curQ = qs[room.current_q];
  const currentReview =
    myRound && curQ
      ? {
          answerIndex: curQ.answerIndex,
          legalRef: curQ.legalRef,
          aiExplanation: curQ.aiExplanation,
        }
      : null;

  const reviewItems =
    room.status === "finished"
      ? qs.map((q, idx) => {
          const r = getRoundEntry(answers, idx);
          const mine = r?.[role];
          return {
            index: idx + 1,
            questionId: q.id,
            category: q.category,
            subject: q.subject,
            question: q.question,
            options: q.options,
            picked: mine?.picked ?? null,
            answerIndex: q.answerIndex,
            isCorrect: Boolean(mine?.correct),
            points: mine?.points ?? 0,
            elapsedMs: mine?.elapsedMs ?? settings.timeLimitSec * 1000,
            legalRef: q.legalRef,
            aiExplanation: q.aiExplanation,
          };
        })
      : [];

  const myHintsList = answers._hints?.[role] || [];
  const oppHintsList = answers._hints?.[oppRole] || [];
  const myHintsUsed = Array.isArray(myHintsList) ? myHintsList.length : 0;
  const oppHintsUsed = Array.isArray(oppHintsList) ? oppHintsList.length : 0;

  return {
    roomCode: room.room_code,
    status: room.status,
    subject: room.subject,
    settings,
    totalQuestions: qCount,
    matchSeq: room.match_seq || 1,
    role,
    currentQ: room.current_q,
    timeLimitMs: settings.timeLimitSec * 1000,
    serverNow,
    revealAt,
    revealBufferMs: REVEAL_BUFFER_MS,
    autoAdvanceMs: AUTO_ADVANCE_REVIEW_MS,
    hintsUsed: myHintsUsed,
    me: {
      name: role === "host" ? room.host_name : room.guest_name || "ผู้ท้าชิง",
      div: role === "host" ? room.host_div : room.guest_div || 5,
      score: role === "host" ? room.host_score : room.guest_score,
      correct: myCorrect,
      rematch: role === "host" ? room.host_rematch : room.guest_rematch,
    },
    opponent: room.guest_id
      ? {
          name: oppRole === "host" ? room.host_name : room.guest_name || "เพื่อนร่วมห้อง",
          div: oppRole === "host" ? room.host_div : room.guest_div || 5,
          score: oppRole === "host" ? room.host_score : room.guest_score,
          correct: oppCorrect,
          rematch: oppRole === "host" ? room.host_rematch : room.guest_rematch,
          avatar: oppRole === "host" ? "👑" : "🔥",
        }
      : null,
    matchStats: {
      totalQuestions: qCount,
      me: {
        score: role === "host" ? room.host_score : room.guest_score,
        correct: myCorrect,
        accuracyPct: Math.round((myCorrect / qCount) * 100),
        avgTimeMs: myCountMs > 0 ? Math.round(myTotalMs / myCountMs) : 0,
        maxCombo: myMaxCombo,
        hintsUsed: myHintsUsed,
        timeline: myTimeline,
      },
      opponent: room.guest_id
        ? {
            score: oppRole === "host" ? room.host_score : room.guest_score,
            correct: oppCorrect,
            accuracyPct: Math.round((oppCorrect / qCount) * 100),
            avgTimeMs: oppCountMs > 0 ? Math.round(oppTotalMs / oppCountMs) : 0,
            maxCombo: oppMaxCombo,
            hintsUsed: oppHintsUsed,
            timeline: oppTimeline,
          }
        : null,
    },
    myCurrentAnswer: myRound,
    oppAnsweredCurrent: Boolean(oppRound),
    oppCurrentPoints: bothAnsweredCurrent && oppRound ? oppRound.points : null,
    bothAnsweredCurrent,
    currentReview,
    reviewItems,
    questions: room.status !== "waiting" ? qs.map(stripAnswer) : [],
  };
}

// ============================================================================
// GET /api/m1pro/battle-room?code=482910&playerId=...
// ============================================================================
export async function GET(req: NextRequest) {
  try {
    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ ok: false, error: "ระบบห้องดวลสดยังไม่พร้อมใช้งาน" }, { status: 500 });
    }

    const code = String(req.nextUrl.searchParams.get("code") || "").replace(/\D/g, "").slice(0, 6);
    const playerId = String(req.nextUrl.searchParams.get("playerId") || "").trim();
    if (code.length !== 6 || !playerId) {
      return NextResponse.json({ ok: false, error: "รหัสห้องต้องเป็นตัวเลข 6 หลักครับ" }, { status: 400 });
    }

    const { data: rawRoom, error } = await admin
      .from("m1pro_battle_rooms")
      .select("*")
      .eq("room_code", code)
      .maybeSingle<BattleRoomRow>();

    if (error) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบตารางห้องดวลสด (กรุณารัน SQL m1pro_battle_rooms ใน Supabase ก่อนครับ)" },
        { status: 500 }
      );
    }
    if (!rawRoom) {
      return NextResponse.json({ ok: false, error: "ไม่พบห้องดวลรหัสนี้ หรือห้องหมดอายุแล้ว" }, { status: 404 });
    }
    if (new Date(rawRoom.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "ห้องดวลนี้หมดอายุแล้ว กรุณาสร้างห้องใหม่ครับ" }, { status: 410 });
    }
    if (rawRoom.host_id !== playerId && rawRoom.guest_id !== playerId) {
      return NextResponse.json({ ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" }, { status: 403 });
    }

    // Auto-resolve timed-out round if opponent disconnected/closed tab
    const room = await maybeAutoResolveTimedOutRound(admin, rawRoom);

    return NextResponse.json(
      { ok: true, serverNow: Date.now(), room: buildClientSnapshot(room, playerId) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[M1Pro Battle Room GET] Error:", err);
    return NextResponse.json({ ok: false, error: "เชื่อมต่อห้องดวลสดไม่สำเร็จ" }, { status: 500 });
  }
}

// ============================================================================
// POST /api/m1pro/battle-room
// Actions: "create" | "join" | "answer" | "advance" | "hint" | "rematch"
// ============================================================================
export async function POST(req: NextRequest) {
  try {
    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ ok: false, error: "ระบบห้องดวลสดยังไม่พร้อมใช้งาน" }, { status: 500 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action || "").trim();
    const playerId = String(body.playerId || "").trim().slice(0, 64);

    if (!playerId) {
      return NextResponse.json({ ok: false, error: "ไม่พบรหัสผู้เล่น กรุณารีเฟรชหน้าเว็บ" }, { status: 400 });
    }

    // -----------------------------------------------------
    // 1. CREATE 6-DIGIT ROOM (HOST — Guest limited to 1 trial match via Signed Cookie)
    // -----------------------------------------------------
    if (action === "create") {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      const guestCookie = user ? null : readGuestQuotaCookie(req);

      if (!user && guestCookie && guestCookie.liveRoomMatches >= GUEST_LIVE_ROOM_MAX_MATCHES) {
        return NextResponse.json(
          {
            ok: false,
            code: "AUTH_REQUIRED",
            error:
              "สิทธิ์ทดลองดวลสดรหัส 6 หลักสำหรับผู้เยี่ยมชมครบ 1 แมตช์แล้ว กรุณาเข้าสู่ระบบฟรี (LINE / Google) เพื่อดวลสดกับเพื่อนไม่อั้นครับ!",
          },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      const subject = String(body.subject || "all").trim();
      const hostName = sanitizeName(body.playerName, "เจ้าห้อง ม.1");
      const hostDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));
      const settings = normalizeMatchSettings(body.settings);
      const qIds = pickRandomQuestionIds(subject, settings);

      // Clean up expired rooms opportunistically (non-blocking)
      void admin.from("m1pro_battle_rooms").delete().lt("expires_at", new Date().toISOString());

      let created: BattleRoomRow | null = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const roomCode = generate6DigitCode();
        const { data, error } = await admin
          .from("m1pro_battle_rooms")
          .insert({
            room_code: roomCode,
            status: "waiting",
            subject,
            match_seq: 1,
            question_ids: qIds,
            host_id: playerId,
            host_name: hostName,
            host_div: hostDiv,
            current_q: 0,
            answers_json: { _settings: settings, _hints: { host: [], guest: [] } },
            host_score: 0,
            guest_score: 0,
            expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
          })
          .select("*")
          .single<BattleRoomRow>();

        if (!error && data) {
          created = data;
          break;
        }
        if (error && error.code === "42P01") {
          return NextResponse.json(
            { ok: false, error: "ยังไม่ได้รัน SQL สร้างตาราง m1pro_battle_rooms ใน Supabase ครับ" },
            { status: 500 }
          );
        }
      }

      if (!created) {
        return NextResponse.json({ ok: false, error: "สร้างห้องดวลสดไม่สำเร็จ กรุณาลองใหม่" }, { status: 500 });
      }

      const createRes = NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(created, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
      if (!user && guestCookie) {
        writeGuestQuotaCookie(
          createRes,
          {
            ...guestCookie,
            liveRoomMatches: guestCookie.liveRoomMatches + 1,
          },
          req
        );
      }
      return createRes;
    }

    // All remaining actions require roomCode
    const roomCode = String(body.roomCode || "").replace(/\D/g, "").slice(0, 6);
    if (roomCode.length !== 6) {
      return NextResponse.json({ ok: false, error: "กรุณากรอกรหัสห้อง 6 หลักให้ครบครับ" }, { status: 400 });
    }

    const { data: room, error: fetchErr } = await admin
      .from("m1pro_battle_rooms")
      .select("*")
      .eq("room_code", roomCode)
      .maybeSingle<BattleRoomRow>();

    if (fetchErr || !room) {
      return NextResponse.json({ ok: false, error: "ไม่พบห้องดวลรหัสนี้ กรุณาเช็กรหัส 6 หลักกับเพื่อนอีกครั้ง" }, { status: 404 });
    }
    if (new Date(room.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "ห้องดวลนี้หมดอายุแล้ว กรุณาสร้างห้องใหม่" }, { status: 410 });
    }

    // -----------------------------------------------------
    // 2. JOIN 6-DIGIT ROOM (GUEST — Atomic guest_id IS NULL guard!)
    // -----------------------------------------------------
    if (action === "join") {
      if (room.host_id === playerId || room.guest_id === playerId) {
        return NextResponse.json(
          { ok: true, serverNow: Date.now(), room: buildClientSnapshot(room, playerId) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
      if (room.guest_id && room.guest_id !== playerId) {
        return NextResponse.json({ ok: false, error: "ห้องนี้มีผู้เล่นครบ 2 คนแล้วครับ!" }, { status: 409 });
      }

      // Guest trial limit check (1 match via Signed Cookie)
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      const guestCookie = user ? null : readGuestQuotaCookie(req);

      if (!user && guestCookie && guestCookie.liveRoomMatches >= GUEST_LIVE_ROOM_MAX_MATCHES) {
        return NextResponse.json(
          {
            ok: false,
            code: "AUTH_REQUIRED",
            error:
              "สิทธิ์ทดลองดวลสดรหัส 6 หลักสำหรับผู้เยี่ยมชมครบ 1 แมตช์แล้ว กรุณาเข้าสู่ระบบฟรี (LINE / Google) เพื่อดวลสดกับเพื่อนไม่อั้นครับ!",
          },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      const guestName = sanitizeName(body.playerName, "ผู้ท้าชิง ม.1");
      const guestDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));

      // Schedule Q1 revealAt = now + VS splash (1500ms) — zero extra lock delay
      const q1RevealAt = new Date(Date.now() + INITIAL_VS_SPLASH_MS).toISOString();

      const { data: updated, error: updErr } = await admin
        .from("m1pro_battle_rooms")
        .update({
          guest_id: playerId,
          guest_name: guestName,
          guest_div: guestDiv,
          status: "playing",
          current_q: 0,
          round_started_at: q1RevealAt,
          updated_at: new Date().toISOString(),
        })
        .eq("room_code", roomCode)
        .is("guest_id", null)
        .select("*")
        .maybeSingle<BattleRoomRow>();

      if (updErr) {
        return NextResponse.json({ ok: false, error: "เข้าห้องดวลไม่สำเร็จ กรุณาลองใหม่" }, { status: 500 });
      }
      if (!updated) {
        return NextResponse.json({ ok: false, error: "ห้องนี้มีผู้เล่นครบ 2 คนแล้วครับ!" }, { status: 409 });
      }

      const joinRes = NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(updated, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
      if (!user && guestCookie) {
        writeGuestQuotaCookie(
          joinRes,
          {
            ...guestCookie,
            liveRoomMatches: guestCookie.liveRoomMatches + 1,
          },
          req
        );
      }
      return joinRes;
    }

    // Verify membership for playing actions
    const role: "host" | "guest" | null =
      room.host_id === playerId ? "host" : room.guest_id === playerId ? "guest" : null;
    if (!role) {
      return NextResponse.json({ ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" }, { status: 403 });
    }

    const roomSettings = getRoomSettings(room);
    const roomQCount = Math.max(1, (room.question_ids || []).length || roomSettings.questionCount);
    const roomTimeLimitMs = roomSettings.timeLimitSec * 1000;

    // -----------------------------------------------------
    // 3. HINT (CHEEKY MASCOT 50:50 — Server-Enforced Quota & Deterministic!)
    // -----------------------------------------------------
    if (action === "hint") {
      if (!roomSettings.allowHint) {
        return NextResponse.json(
          { ok: false, error: "ห้องนี้เจ้าห้องปิดตัวช่วย 50:50 (ดวลสดล้วน No-Item!)" },
          { status: 403 }
        );
      }
      const qIndex = Math.max(0, Math.min(roomQCount - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }

      // Server-side quota enforcement (Fair Play: 1 hint per match for everyone, persisted via CAS in _hints)
      const maxServerHints = FAIR_PLAY_MAX_HINTS;
      let latest = room;
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const answers: RoomAnswersMap =
          latest.answers_json && typeof latest.answers_json === "object"
            ? JSON.parse(JSON.stringify(latest.answers_json))
            : {};
        if (!answers._settings) answers._settings = roomSettings;
        const hintsObj: RoomHintsMap = answers._hints && typeof answers._hints === "object"
          ? { host: [...(answers._hints.host || [])], guest: [...(answers._hints.guest || [])] }
          : { host: [], guest: [] };

        const myHints = hintsObj[role] || [];
        if (!myHints.includes(qIndex)) {
          if (myHints.length >= maxServerHints) {
            return NextResponse.json(
              { ok: false, error: "ใช้โควตาคำใบ้ 50:50 ครบสำหรับแมตช์นี้แล้วครับ" },
              { status: 403 }
            );
          }
          myHints.push(qIndex);
          hintsObj[role] = myHints;
          answers._hints = hintsObj;

          const { data: updated } = await admin
            .from("m1pro_battle_rooms")
            .update({
              answers_json: answers,
              updated_at: new Date().toISOString(),
            })
            .eq("room_code", roomCode)
            .eq("updated_at", latest.updated_at)
            .select("*")
            .maybeSingle<BattleRoomRow>();

          if (updated) break;
          const { data: refetched } = await admin
            .from("m1pro_battle_rooms")
            .select("*")
            .eq("room_code", roomCode)
            .maybeSingle<BattleRoomRow>();
          if (!refetched) break;
          latest = refetched;
        } else {
          break;
        }
      }

      const eliminatedIndices = pickDeterministicEliminated(
        roomCode,
        room.match_seq || 1,
        qIndex,
        role,
        q.answerIndex
      );
      const quips = [
        "ชู่วว! พี่เหมียวแอบใบ้ให้เงียบๆ อย่าให้เพื่อนอีกฝั่งรู้! ตัดช้อยส์หลอกทิ้งให้ 2 ข้อละ!",
        "ดวลสดกับเพื่อนห้ามแพ้นะ! อ่ะ เอา 50:50 ไปเลย จิ้มให้ไวกว่าฝั่งนั้น!",
        "เอ๊าา ข้อนี้เพื่อนก็น่าจะงงเหมือนกัน! ตัดออกให้ 2 ตัวละ รีบชิงแต้มเร็ว!"
      ];
      const quip = quips[(qIndex + (room.match_seq || 1)) % quips.length];
      const rawRef = (q.legalRef || "").trim();
      const clueText = rawRef
        ? `จุดโฟกัส: ${rawRef.slice(0, 88)}`
        : `โฟกัสคีย์เวิร์ดหลักของวิชา${q.category || "ม.1"} แล้วเทียบ 2 ช้อยส์ที่เหลือ!`;

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), eliminatedIndices, quip, clueText },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 4. ANSWER QUESTION IN LIVE ROOM (Server-Authoritative Timing + Atomic CAS!)
    // -----------------------------------------------------
    if (action === "answer") {
      const qIndex = Math.max(0, Math.min(roomQCount - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }

      const selectedIndex =
        body.selectedIndex === null || body.selectedIndex === undefined
          ? null
          : Number(body.selectedIndex);

      const nowMs = Date.now();
      let latest: BattleRoomRow = room;
      let savedRoom: BattleRoomRow | null = null;
      let finalEntry: RoundAnswerEntry | null = null;

      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const revealAtMs = latest.round_started_at
          ? new Date(latest.round_started_at).getTime()
          : nowMs;

        // Server-Authoritative elapsed time from revealAt
        const rawServerElapsed = nowMs - revealAtMs;

        // Reject answers arriving past timeLimit + network grace (count as timeout)
        const timedOutOnServer =
          qIndex === latest.current_q && rawServerElapsed > roomTimeLimitMs + ANSWER_NETWORK_GRACE_MS;
        const effectiveSelected = timedOutOnServer ? null : selectedIndex;
        const serverElapsedMs = Math.max(
          400,
          Math.min(roomTimeLimitMs, Math.floor(Math.max(0, rawServerElapsed)))
        );

        const answers: RoomAnswersMap =
          latest.answers_json && typeof latest.answers_json === "object"
            ? JSON.parse(JSON.stringify(latest.answers_json))
            : {};
        if (!answers._settings) answers._settings = roomSettings;
        const key = String(qIndex);
        const roundObj = getRoundEntry(answers, qIndex) || {};
        answers[key] = roundObj;

        // Idempotent guard: if already answered this question, return existing grade
        let myEntry = roundObj[role];
        if (myEntry) {
          finalEntry = myEntry;
          savedRoom = latest;
          break;
        }

        const isCorrect = effectiveSelected !== null && effectiveSelected === q.answerIndex;
        // Server-computed combo streak (never trust client prevCombo)
        const prevCombo = computeServerComboBefore(answers, role, qIndex);
        const comboStreak = isCorrect ? prevCombo + 1 : 0;
        const comboBonus = isCorrect ? getComboBonus(comboStreak) : 0;
        const points = computeSpeedPoints(isCorrect, serverElapsedMs, roomTimeLimitMs) + comboBonus;
        myEntry = {
          picked: effectiveSelected,
          elapsedMs: serverElapsedMs,
          correct: isCorrect,
          points,
          comboStreak,
          comboBonus,
        };
        roundObj[role] = myEntry;

        // Recalculate totals cleanly from answers map
        let hostScore = 0;
        let guestScore = 0;
        let allQuestionsFinished = true;
        const lastRoundBothDone =
          qIndex === roomQCount - 1 && Boolean(roundObj.host && roundObj.guest);

        for (let i = 0; i < roomQCount; i++) {
          const r = getRoundEntry(answers, i);
          if (r?.host) hostScore += r.host.points || 0;
          if (r?.guest) guestScore += r.guest.points || 0;
          if (!r?.host || !r?.guest) allQuestionsFinished = false;
        }

        const nextStatus: "playing" | "finished" =
          allQuestionsFinished || lastRoundBothDone ? "finished" : "playing";

        const { data: updated, error: updErr } = await admin
          .from("m1pro_battle_rooms")
          .update({
            answers_json: answers,
            host_score: hostScore,
            guest_score: guestScore,
            status: nextStatus,
            updated_at: new Date().toISOString(),
          })
          .eq("room_code", roomCode)
          .eq("updated_at", latest.updated_at)
          .select("*")
          .maybeSingle<BattleRoomRow>();

        if (!updErr && updated) {
          finalEntry = myEntry;
          savedRoom = updated;
          break;
        }

        // CAS conflict (other player wrote at the same millisecond) — refetch & merge!
        const { data: refetched } = await admin
          .from("m1pro_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();
        if (!refetched) break;
        latest = refetched;
      }

      if (!savedRoom || !finalEntry) {
        return NextResponse.json({ ok: false, error: "บันทึกคำตอบไม่สำเร็จ กรุณาลองอีกครั้ง" }, { status: 500 });
      }

      return NextResponse.json(
        {
          ok: true,
          serverNow: Date.now(),
          isCorrect: finalEntry.correct,
          answerIndex: q.answerIndex,
          playerPoints: finalEntry.points,
          elapsedMs: finalEntry.elapsedMs,
          comboStreak: finalEntry.comboStreak,
          comboBonus: finalEntry.comboBonus,
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
          room: buildClientSnapshot(savedRoom, playerId),
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 5. ADVANCE TO NEXT QUESTION (IDEMPOTENT + FAIR SYNC revealAt = now + 2000ms)
    // -----------------------------------------------------
    if (action === "advance") {
      const resolvedRoom = await maybeAutoResolveTimedOutRound(admin, room);
      const fromQ = Math.max(0, Math.min(roomQCount - 1, Math.floor(Number(body.fromQ) || 0)));
      const answers: RoomAnswersMap =
        resolvedRoom.answers_json && typeof resolvedRoom.answers_json === "object"
          ? resolvedRoom.answers_json
          : {};
      const curRound = getRoundEntry(answers, fromQ);
      const bothReady = Boolean(curRound?.host && curRound?.guest);

      if (
        resolvedRoom.status === "playing" &&
        resolvedRoom.current_q === fromQ &&
        fromQ >= roomQCount - 1 &&
        bothReady
      ) {
        const { data: finishedRow } = await admin
          .from("m1pro_battle_rooms")
          .update({
            status: "finished",
            updated_at: new Date().toISOString(),
          })
          .eq("room_code", roomCode)
          .eq("status", "playing")
          .select("*")
          .maybeSingle<BattleRoomRow>();

        return NextResponse.json(
          { ok: true, serverNow: Date.now(), room: buildClientSnapshot(finishedRow || resolvedRoom, playerId) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }

      if (
        resolvedRoom.status === "playing" &&
        resolvedRoom.current_q === fromQ &&
        fromQ < roomQCount - 1 &&
        bothReady
      ) {
        const nextRevealAt = new Date().toISOString();
        const { data: updated } = await admin
          .from("m1pro_battle_rooms")
          .update({
            current_q: fromQ + 1,
            round_started_at: nextRevealAt,
            updated_at: new Date().toISOString(),
          })
          .eq("room_code", roomCode)
          .eq("current_q", fromQ)
          .select("*")
          .maybeSingle<BattleRoomRow>();

        return NextResponse.json(
          { ok: true, serverNow: Date.now(), room: buildClientSnapshot(updated || resolvedRoom, playerId) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }

      // If another player already advanced, return the latest snapshot seamlessly
      const { data: fresh } = await admin
        .from("m1pro_battle_rooms")
        .select("*")
        .eq("room_code", roomCode)
        .maybeSingle<BattleRoomRow>();

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(fresh || resolvedRoom, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 6. REMATCH IN SAME ROOM (eFootball Instant Rematch + Fair Sync revealAt!)
    // -----------------------------------------------------
    if (action === "rematch") {
      let latest = room;
      let savedRoom: BattleRoomRow | null = null;

      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const nextHostRematch = role === "host" ? true : latest.host_rematch;
        const nextGuestRematch = role === "guest" ? true : latest.guest_rematch;

        let patch: Record<string, unknown> = {
          host_rematch: nextHostRematch,
          guest_rematch: nextGuestRematch,
          updated_at: new Date().toISOString(),
        };

        if (nextHostRematch && nextGuestRematch) {
          const rematchRevealAt = new Date(
            Date.now() + INITIAL_VS_SPLASH_MS
          ).toISOString();
          patch = {
            status: "playing",
            match_seq: (latest.match_seq || 1) + 1,
            question_ids: pickRandomQuestionIds(latest.subject || "all", roomSettings),
            current_q: 0,
            round_started_at: rematchRevealAt,
            answers_json: { _settings: roomSettings, _hints: { host: [], guest: [] } },
            host_score: 0,
            guest_score: 0,
            host_rematch: false,
            guest_rematch: false,
            expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
            updated_at: new Date().toISOString(),
          };
        }

        const { data: updated, error: updErr } = await admin
          .from("m1pro_battle_rooms")
          .update(patch)
          .eq("room_code", roomCode)
          .eq("updated_at", latest.updated_at)
          .select("*")
          .maybeSingle<BattleRoomRow>();

        if (!updErr && updated) {
          savedRoom = updated;
          break;
        }

        const { data: refetched } = await admin
          .from("m1pro_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();
        if (!refetched) break;
        latest = refetched;
      }

      if (!savedRoom) {
        return NextResponse.json({ ok: false, error: "ไม่สามารถขอแก้มือได้ กรุณาลองใหม่" }, { status: 500 });
      }

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(savedRoom, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json({ ok: false, error: "action ไม่ถูกต้อง" }, { status: 400 });
  } catch (err) {
    console.error("[M1Pro Battle Room POST] Error:", err);
    return NextResponse.json({ ok: false, error: "เกิดข้อผิดพลาดในระบบห้องดวลสด" }, { status: 500 });
  }
}
