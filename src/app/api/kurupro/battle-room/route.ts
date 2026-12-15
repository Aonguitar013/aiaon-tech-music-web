import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getKuruProServiceClient } from "@/utils/kurupro/adminClient";
import {
  GUEST_LIVE_ROOM_MAX_MATCHES,
  NO_STORE_HEADERS,
  readGuestQuotaCookie,
  writeGuestQuotaCookie,
} from "@/utils/kurupro/quotaCookie";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type KuruProQuestion,
} from "@/data/kurupro/questions";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const FAIR_PLAY_MAX_HINTS = 1;

const DEFAULT_QUESTION_COUNT = 5;
const DEFAULT_TIME_LIMIT_SEC = 30;
const REVEAL_BUFFER_MS = 2000;
const INITIAL_VS_SPLASH_MS = 1500;
const AUTO_ADVANCE_REVIEW_MS = 6000;
const ANSWER_NETWORK_GRACE_MS = 2000;
const ROUND_TIMEOUT_GRACE_MS = 2500;
const MAX_CAS_RETRIES = 4;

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

function getPoolBySubject(subject: string): KuruProQuestion[] {
  switch (subject) {
    case "m1_ethics":
    case "tgat1_english":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "M1 บริบทโลกและจรรยาบรรณ"
      );
    case "m2_psychology":
    case "tgat2_critical_logical":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "M2 จิตวิทยาและการให้คำปรึกษา"
      );
    case "m3_curriculum":
    case "tgat3_future_workforce":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "M3 หลักสูตร ศาสตร์การสอน และดิจิทัล"
      );
    case "m4_assessment":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "M4 วัดประเมินผลและวิจัยในชั้นเรียน"
      );
    case "m5_qa":
      return CORE_QUESTIONS.filter(
        (q) => q.category === "M5 ประกันคุณภาพการศึกษา (QA)"
      );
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

function pickDeterministicEliminated(
  roomCode: string,
  matchSeq: number,
  qIndex: number,
  role: "host" | "guest",
  answerIndex: number,
  optionCount = 5
): number[] {
  const wrongIndices = Array.from({ length: Math.max(2, optionCount) }, (_, idx) => idx).filter(
    (idx) => idx !== answerIndex
  );
  let hash = 0;
  const seed = `${roomCode}:${matchSeq}:${qIndex}:${role}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const keepIdx = hash % wrongIndices.length;
  return wrongIndices.filter((_, idx) => idx !== keepIdx).sort((a, b) => a - b);
}

async function maybeAutoResolveTimedOutRound(
  admin: NonNullable<ReturnType<typeof getKuruProServiceClient>>,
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
    .from("kurupro_battle_rooms")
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
    .filter((x): x is KuruProQuestion => Boolean(x));
  const qCount = Math.max(1, qs.length || settings.questionCount);

  const curRound = getRoundEntry(answers, room.current_q) || {};
  const myRound = curRound[role] || null;
  const oppRound = curRound[oppRole] || null;
  const bothAnsweredCurrent = Boolean(myRound && oppRound);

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
      name: role === "host" ? room.host_name : room.guest_name || "ผู้ร่วมประลอง",
      div: role === "host" ? room.host_div : room.guest_div || 5,
      score: role === "host" ? room.host_score : room.guest_score,
      correct: myCorrect,
      rematch: role === "host" ? room.host_rematch : room.guest_rematch,
    },
    opponent: room.guest_id
      ? {
          name: oppRole === "host" ? room.host_name : room.guest_name || "เพื่อนร่วมสนามสอบ",
          div: oppRole === "host" ? room.host_div : room.guest_div || 5,
          score: oppRole === "host" ? room.host_score : room.guest_score,
          correct: oppCorrect,
          rematch: oppRole === "host" ? room.host_rematch : room.guest_rematch,
          avatar: oppRole === "host" ? "👑" : "🎓",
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
// GET /api/kurupro/battle-room?code=482910&playerId=...
// ============================================================================
export async function GET(req: NextRequest) {
  try {
    const admin = getKuruProServiceClient();
    if (!admin) {
      return NextResponse.json(
        { ok: false, error: "ระบบห้องดวลสดยังไม่พร้อมใช้งาน" },
        { status: 500, headers: RESPONSE_HEADERS }
      );
    }

    const code = String(req.nextUrl.searchParams.get("code") || "").replace(/\D/g, "").slice(0, 6);
    const playerId = String(req.nextUrl.searchParams.get("playerId") || "").trim();
    if (code.length !== 6 || !playerId) {
      return NextResponse.json(
        { ok: false, error: "รหัสห้องต้องเป็นตัวเลข 6 หลักครับ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const { data: rawRoom, error } = await admin
      .from("kurupro_battle_rooms")
      .select("*")
      .eq("room_code", code)
      .maybeSingle<BattleRoomRow>();

    if (error) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบตารางห้องดวลสด (กรุณารัน SQL kurupro_battle_rooms ใน Supabase ก่อนครับ)" },
        { status: 500, headers: RESPONSE_HEADERS }
      );
    }
    if (!rawRoom) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบห้องดวลรหัสนี้ หรือห้องหมดอายุแล้ว" },
        { status: 404, headers: RESPONSE_HEADERS }
      );
    }
    if (new Date(rawRoom.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { ok: false, error: "ห้องดวลนี้หมดอายุแล้ว กรุณาสร้างห้องใหม่ครับ" },
        { status: 410, headers: RESPONSE_HEADERS }
      );
    }
    if (rawRoom.host_id !== playerId && rawRoom.guest_id !== playerId) {
      return NextResponse.json(
        { ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" },
        { status: 403, headers: RESPONSE_HEADERS }
      );
    }

    const room = await maybeAutoResolveTimedOutRound(admin, rawRoom);

    return NextResponse.json(
      { ok: true, serverNow: Date.now(), room: buildClientSnapshot(room, playerId) },
      { headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[KuruPro Battle Room GET] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เชื่อมต่อห้องดวลสดไม่สำเร็จ" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}

// ============================================================================
// POST /api/kurupro/battle-room
// Actions: "create" | "join" | "answer" | "advance" | "hint" | "rematch"
// ============================================================================
export async function POST(req: NextRequest) {
  try {
    const admin = getKuruProServiceClient();
    if (!admin) {
      return NextResponse.json(
        { ok: false, error: "ระบบห้องดวลสดยังไม่พร้อมใช้งาน" },
        { status: 500, headers: RESPONSE_HEADERS }
      );
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action || "").trim();
    const playerId = String(body.playerId || "").trim().slice(0, 64);

    if (!playerId) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบรหัสผู้เล่น กรุณารีเฟรชหน้าเว็บ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    // -----------------------------------------------------
    // 1. CREATE 6-DIGIT ROOM (HOST)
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
              "สิทธิ์ทดลองดวลสดรหัส 6 หลักสำหรับผู้เยี่ยมชมครบ 1 แมตช์แล้ว กรุณาเข้าสู่ระบบฟรี (LINE / Google) เพื่อดวลสดกับเพื่อนร่วมสนามสอบวิชาครูไม่อั้นครับ",
          },
          { status: 401, headers: RESPONSE_HEADERS }
        );
      }

      const subject = String(body.subject || "all").trim();
      const hostName = sanitizeName(body.playerName, "เจ้าห้องติว");
      const hostDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));
      const settings = normalizeMatchSettings(body.settings);
      const qIds = pickRandomQuestionIds(subject, settings);

      void admin.from("kurupro_battle_rooms").delete().lt("expires_at", new Date().toISOString());

      let created: BattleRoomRow | null = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const roomCode = generate6DigitCode();
        const { data, error } = await admin
          .from("kurupro_battle_rooms")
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
            { ok: false, error: "ยังไม่ได้รัน SQL สร้างตาราง kurupro_battle_rooms ใน Supabase ครับ" },
            { status: 500, headers: RESPONSE_HEADERS }
          );
        }
      }

      if (!created) {
        return NextResponse.json(
          { ok: false, error: "สร้างห้องดวลสดไม่สำเร็จ กรุณาลองใหม่" },
          { status: 500, headers: RESPONSE_HEADERS }
        );
      }

      const createRes = NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(created, playerId) },
        { headers: RESPONSE_HEADERS }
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

    const roomCode = String(body.roomCode || "").replace(/\D/g, "").slice(0, 6);
    if (roomCode.length !== 6) {
      return NextResponse.json(
        { ok: false, error: "กรุณากรอกรหัสห้อง 6 หลักให้ครบครับ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const { data: room, error: fetchErr } = await admin
      .from("kurupro_battle_rooms")
      .select("*")
      .eq("room_code", roomCode)
      .maybeSingle<BattleRoomRow>();

    if (fetchErr || !room) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบห้องดวลรหัสนี้ กรุณาตรวจสอบรหัส 6 หลักกับเพื่อนอีกครั้ง" },
        { status: 404, headers: RESPONSE_HEADERS }
      );
    }
    if (new Date(room.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { ok: false, error: "ห้องดวลนี้หมดอายุแล้ว กรุณาสร้างห้องใหม่" },
        { status: 410, headers: RESPONSE_HEADERS }
      );
    }

    // -----------------------------------------------------
    // 2. JOIN 6-DIGIT ROOM (GUEST)
    // -----------------------------------------------------
    if (action === "join") {
      if (room.host_id === playerId || room.guest_id === playerId) {
        return NextResponse.json(
          { ok: true, serverNow: Date.now(), room: buildClientSnapshot(room, playerId) },
          { headers: RESPONSE_HEADERS }
        );
      }
      if (room.guest_id && room.guest_id !== playerId) {
        return NextResponse.json(
          { ok: false, error: "ห้องนี้มีผู้เข้าประลองครบ 2 คนแล้วครับ" },
          { status: 409, headers: RESPONSE_HEADERS }
        );
      }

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
              "สิทธิ์ทดลองดวลสดรหัส 6 หลักสำหรับผู้เยี่ยมชมครบ 1 แมตช์แล้ว กรุณาเข้าสู่ระบบฟรี (LINE / Google) เพื่อดวลสดกับเพื่อนร่วมสนามสอบวิชาครูไม่อั้นครับ",
          },
          { status: 401, headers: RESPONSE_HEADERS }
        );
      }

      const guestName = sanitizeName(body.playerName, "ผู้ร่วมประลอง");
      const guestDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));
      const q1RevealAt = new Date(Date.now() + INITIAL_VS_SPLASH_MS + REVEAL_BUFFER_MS).toISOString();

      const { data: updated, error: updErr } = await admin
        .from("kurupro_battle_rooms")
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
        return NextResponse.json(
          { ok: false, error: "เข้าห้องดวลไม่สำเร็จ กรุณาลองใหม่" },
          { status: 500, headers: RESPONSE_HEADERS }
        );
      }
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: "ห้องนี้มีผู้เข้าประลองครบ 2 คนแล้วครับ" },
          { status: 409, headers: RESPONSE_HEADERS }
        );
      }

      const joinRes = NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(updated, playerId) },
        { headers: RESPONSE_HEADERS }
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

    const role: "host" | "guest" | null =
      room.host_id === playerId ? "host" : room.guest_id === playerId ? "guest" : null;
    if (!role) {
      return NextResponse.json(
        { ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" },
        { status: 403, headers: RESPONSE_HEADERS }
      );
    }

    const roomSettings = getRoomSettings(room);
    const roomQCount = Math.max(1, (room.question_ids || []).length || roomSettings.questionCount);
    const roomTimeLimitMs = roomSettings.timeLimitSec * 1000;

    // -----------------------------------------------------
    // 3. HINT (P'SOMJEED AI 50:50)
    // -----------------------------------------------------
    if (action === "hint") {
      if (!roomSettings.allowHint) {
        return NextResponse.json(
          { ok: false, error: "ห้องนี้เจ้าห้องปิดตัวช่วย 50:50 (ประลองสดล้วนไม่ใช้ตัวช่วย)" },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }
      const qIndex = Math.max(0, Math.min(roomQCount - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
      }

      const maxServerHints = FAIR_PLAY_MAX_HINTS;
      let latest = room;
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const answers: RoomAnswersMap =
          latest.answers_json && typeof latest.answers_json === "object"
            ? JSON.parse(JSON.stringify(latest.answers_json))
            : {};
        if (!answers._settings) answers._settings = roomSettings;
        const hintsObj: RoomHintsMap =
          answers._hints && typeof answers._hints === "object"
            ? { host: [...(answers._hints.host || [])], guest: [...(answers._hints.guest || [])] }
            : { host: [], guest: [] };

        const myHints = hintsObj[role] || [];
        if (!myHints.includes(qIndex)) {
          if (myHints.length >= maxServerHints) {
            return NextResponse.json(
              { ok: false, error: "ใช้โควตาคำใบ้ 50:50 ครบสำหรับแมตช์นี้แล้วครับ" },
              { status: 403, headers: RESPONSE_HEADERS }
            );
          }
          myHints.push(qIndex);
          hintsObj[role] = myHints;
          answers._hints = hintsObj;

          const { data: updated } = await admin
            .from("kurupro_battle_rooms")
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
            .from("kurupro_battle_rooms")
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
        q.answerIndex,
        Array.isArray(q.options) && q.options.length > 0 ? q.options.length : 5
      );
      const quips = [
        "น้องบัณฑิตตัดช้อยส์หลอกออกให้เหลือ 2 ตัวเลือกสำคัญแล้วครับ จับคีย์เวิร์ดให้แม่นแล้วกดเลย!",
        "ใช้ตัวช่วย 50:50 แล้วครับ เทียบหลักการของ 2 ตัวเลือกที่เหลือให้ชัดก่อนหมดเวลานะ!",
        "คัดกรองช้อยส์หลอกให้แล้วครับ โฟกัสหลักวิชาครู 5 มาตรฐานแล้วชิงคะแนนเลย!",
      ];
      const quip = quips[(qIndex + (room.match_seq || 1)) % quips.length];
      const rawRef = (q.legalRef || "").trim();
      const clueText = rawRef
        ? `แนวข้อสอบจุดโฟกัส: ${rawRef.slice(0, 96)}`
        : `โฟกัสคีย์เวิร์ดหลักของมาตรฐาน ${q.category || "วิชาครู 5 มาตรฐาน"} แล้วเทียบ 2 ตัวเลือกที่เหลือครับ`;

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), eliminatedIndices, quip, clueText },
        { headers: RESPONSE_HEADERS }
      );
    }

    // -----------------------------------------------------
    // 4. ANSWER QUESTION IN LIVE ROOM (CAS)
    // -----------------------------------------------------
    if (action === "answer") {
      const qIndex = Math.max(0, Math.min(roomQCount - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบข้อสอบ" },
          { status: 404, headers: RESPONSE_HEADERS }
        );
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

        const rawServerElapsed = nowMs - revealAtMs;
        if (qIndex === latest.current_q && rawServerElapsed < -350 && selectedIndex !== null) {
          return NextResponse.json(
            { ok: false, error: "ยังไม่ถึงเวลาเปิดโจทย์ กรุณารอสัญญาณเริ่มพร้อมกันครับ" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }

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

        let myEntry = roundObj[role];
        if (myEntry) {
          finalEntry = myEntry;
          savedRoom = latest;
          break;
        }

        const isCorrect = effectiveSelected !== null && effectiveSelected === q.answerIndex;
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
          .from("kurupro_battle_rooms")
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

        const { data: refetched } = await admin
          .from("kurupro_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();
        if (!refetched) break;
        latest = refetched;
      }

      if (!savedRoom || !finalEntry) {
        return NextResponse.json(
          { ok: false, error: "บันทึกคำตอบไม่สำเร็จ กรุณาลองอีกครั้ง" },
          { status: 500, headers: RESPONSE_HEADERS }
        );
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
        { headers: RESPONSE_HEADERS }
      );
    }

    // -----------------------------------------------------
    // 5. ADVANCE TO NEXT QUESTION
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
          .from("kurupro_battle_rooms")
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
          { headers: RESPONSE_HEADERS }
        );
      }

      if (
        resolvedRoom.status === "playing" &&
        resolvedRoom.current_q === fromQ &&
        fromQ < roomQCount - 1 &&
        bothReady
      ) {
        const nextRevealAt = new Date(Date.now() + REVEAL_BUFFER_MS).toISOString();
        const { data: updated } = await admin
          .from("kurupro_battle_rooms")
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
          { headers: RESPONSE_HEADERS }
        );
      }

      const { data: fresh } = await admin
        .from("kurupro_battle_rooms")
        .select("*")
        .eq("room_code", roomCode)
        .maybeSingle<BattleRoomRow>();

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(fresh || resolvedRoom, playerId) },
        { headers: RESPONSE_HEADERS }
      );
    }

    // -----------------------------------------------------
    // 6. REMATCH IN SAME ROOM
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
            Date.now() + INITIAL_VS_SPLASH_MS + REVEAL_BUFFER_MS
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
          .from("kurupro_battle_rooms")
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
          .from("kurupro_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();
        if (!refetched) break;
        latest = refetched;
      }

      if (!savedRoom) {
        return NextResponse.json(
          { ok: false, error: "ไม่สามารถขอแก้มือได้ กรุณาลองใหม่" },
          { status: 500, headers: RESPONSE_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: true, serverNow: Date.now(), room: buildClientSnapshot(savedRoom, playerId) },
        { headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: "action ไม่ถูกต้อง" },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[KuruPro Battle Room POST] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในระบบห้องดวลสด" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
