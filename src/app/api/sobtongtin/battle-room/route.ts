import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getSobTongtinServiceClient } from "@/utils/sobtongtin/adminClient";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type SobTongtinQuestion,
} from "@/data/sobtongtin/questions";
import { getDivisionByRp } from "@/data/sobtongtin/tracks";
import {
  GUEST_LIVE_ROOM_MAX_MATCHES,
  NO_STORE_HEADERS,
  readGuestQuotaCookie,
  writeGuestQuotaCookie,
} from "@/utils/sobtongtin/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const FAIR_PLAY_MAX_HINTS = 1;
const DEFAULT_QUESTION_COUNT = 5;
const DEFAULT_TIME_LIMIT_SEC = 15;
const REVEAL_BUFFER_MS = 2000;
const INITIAL_VS_SPLASH_MS = 1500;
const AUTO_ADVANCE_REVIEW_MS = 2500;
const ANSWER_NETWORK_GRACE_MS = 2000;
const ROUND_TIMEOUT_GRACE_MS = 2500;
const MAX_CAS_RETRIES = 4;

interface RoomMatchSettings {
  questionCount: 5 | 10 | 15;
  timeLimitSec: 10 | 15 | 25;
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
    | { host?: RoundAnswerEntry; guest?: RoundAnswerEntry }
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

function shuffleCopy<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateRoomCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

function getPoolBySubject(subject: string): SobTongtinQuestion[] {
  switch (subject) {
    case "local_law":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (กฎหมายท้องถิ่น)");
    case "general_ability":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ความสามารถทั่วไป)");
    case "thai_lang":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ภาษาไทย)");
    case "english":
      return CORE_QUESTIONS.filter((q) => q.category === "ภาค ก (ภาษาอังกฤษ)");
    default:
      return [...CORE_QUESTIONS];
  }
}

function normalizeMatchSettings(raw: unknown): RoomMatchSettings {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const qNum = Number(obj.questionCount);
  const questionCount: 5 | 10 | 15 = qNum === 10 ? 10 : qNum === 15 ? 15 : DEFAULT_QUESTION_COUNT;
  const tNum = Number(obj.timeLimitSec);
  const timeLimitSec: 10 | 15 | 25 = tNum === 10 ? 10 : tNum === 25 ? 25 : DEFAULT_TIME_LIMIT_SEC;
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
  if (!v || typeof v !== "object" || "questionCount" in v) return undefined;
  if (Array.isArray((v as RoomHintsMap).host) || Array.isArray((v as RoomHintsMap).guest)) {
    return undefined;
  }
  return v as { host?: RoundAnswerEntry; guest?: RoundAnswerEntry };
}

function pickRoomQuestionIds(subject: string, settings: RoomMatchSettings): number[] {
  let pool = getPoolBySubject(subject);
  if (settings.difficulty === "traps") {
    const traps = pool.filter((q) => q.isTrap);
    if (traps.length >= settings.questionCount) {
      pool = traps;
    }
  }
  return shuffleCopy(pool)
    .slice(0, settings.questionCount)
    .map((q) => q.id);
}

function computeComboBefore(
  answers: RoomAnswersMap,
  role: "host" | "guest",
  beforeIdx: number
): number {
  let streak = 0;
  for (let i = beforeIdx - 1; i >= 0; i--) {
    const entry = getRoundEntry(answers, i)?.[role];
    if (entry && entry.correct) streak += 1;
    else break;
  }
  return streak;
}

function serializeRoomForClient(room: BattleRoomRow, viewerId: string) {
  const settings = getRoomSettings(room);
  const answers = (room.answers_json || {}) as RoomAnswersMap;
  const qids = Array.isArray(room.question_ids) ? room.question_ids : [];
  const role: "host" | "guest" | "spectator" =
    viewerId === room.host_id
      ? "host"
      : viewerId === room.guest_id
      ? "guest"
      : "spectator";

  // SECURITY: stripAnswer() on all questions; only reveal correctIndex for completed rounds or finished match
  const questions = qids
    .map((id) => getQuestionById(id))
    .filter((q): q is SobTongtinQuestion => Boolean(q))
    .map((q, idx) => {
      const pub = stripAnswer(q);
      const round = getRoundEntry(answers, idx);
      const roundDone =
        room.status === "finished" ||
        idx < room.current_q ||
        Boolean(round?.host && round?.guest);
      return roundDone
        ? {
            ...pub,
            correctIndex: q.answerIndex,
            legalRef: q.legalRef,
            aiExplanation: q.aiExplanation,
          }
        : pub;
    });

  return {
    roomCode: room.room_code,
    status: room.status,
    subject: room.subject,
    matchSeq: room.match_seq,
    settings,
    role,
    host: { name: room.host_name, div: room.host_div, score: room.host_score, rematch: room.host_rematch },
    guest: room.guest_id
      ? { name: room.guest_name, div: room.guest_div ?? 5, score: room.guest_score, rematch: room.guest_rematch }
      : null,
    currentQ: room.current_q,
    roundStartedAt: room.round_started_at,
    serverNow: new Date().toISOString(),
    revealBufferMs: REVEAL_BUFFER_MS,
    autoAdvanceReviewMs: AUTO_ADVANCE_REVIEW_MS,
    answers,
    questions,
    expiresAt: room.expires_at,
  };
}

async function resolvePlayerIdentity(req: NextRequest, body: Record<string, unknown>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

  if (user) {
    const admin = getSobTongtinServiceClient();
    const { data: profile } = admin
      ? await admin
          .from("sobtongtin_profiles")
          .select("display_name, stats_json")
          .eq("user_id", user.id)
          .maybeSingle<{ display_name?: string | null; stats_json?: Record<string, unknown> | null }>()
      : { data: null };
    const rp = Number((profile?.stats_json?.battle as Record<string, unknown> | undefined)?.rp) || 0;
    return {
      isGuest: false,
      playerId: user.id,
      playerName: (profile?.display_name || String(body.playerName || "ผู้เข้าสอบท้องถิ่น")).trim().slice(0, 40),
      playerDiv: getDivisionByRp(rp).div,
    };
  }

  const rawGuestId = String(body.guestId || "").trim().slice(0, 48);
  const playerId = rawGuestId || `guest_${crypto.randomBytes(6).toString("hex")}`;
  return {
    isGuest: true,
    playerId,
    playerName: String(body.playerName || "ผู้ท้าชิง (Guest)").trim().slice(0, 40),
    playerDiv: 5,
  };
}

export async function POST(req: NextRequest) {
  try {
    const admin = getSobTongtinServiceClient();
    if (!admin) {
      return NextResponse.json(
        { ok: false, error: "ระบบห้องดวลสดยังไม่พร้อมใช้งาน (ขาด service_role key)" },
        { status: 503, headers: RESPONSE_HEADERS }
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
    const identity = await resolvePlayerIdentity(req, body);

    // -------------------------------------------------------------------------
    // ACTION 1: CREATE 6-DIGIT ROOM
    // -------------------------------------------------------------------------
    if (action === "create") {
      const guestCookie = identity.isGuest ? readGuestQuotaCookie(req) : null;
      if (identity.isGuest && guestCookie && guestCookie.liveRoomMatches >= GUEST_LIVE_ROOM_MAX_MATCHES) {
        return NextResponse.json(
          {
            ok: false,
            code: "GUEST_LIVE_ROOM_LIMIT",
            error: "ทดลองสร้างห้องดวลสดฟรีครบ 1 แมตช์แล้ว เข้าสู่ระบบ LINE หรือ Google ฟรีเพื่อเล่นต่อได้ไม่อั้นครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      const subject = String(body.subject || "all").trim();
      const settings = normalizeMatchSettings(body.settings);
      const questionIds = pickRoomQuestionIds(subject, settings);

      let roomCode = generateRoomCode();
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data: exists } = await admin
          .from("sobtongtin_battle_rooms")
          .select("room_code")
          .eq("room_code", roomCode)
          .maybeSingle();
        if (!exists) break;
        roomCode = generateRoomCode();
      }

      const nowIso = new Date().toISOString();
      const expiresIso = new Date(Date.now() + 30 * 60_000).toISOString();
      const { data: created, error } = await admin
        .from("sobtongtin_battle_rooms")
        .insert({
          room_code: roomCode,
          status: "waiting",
          subject,
          match_seq: 1,
          question_ids: questionIds,
          host_id: identity.playerId,
          host_name: identity.playerName,
          host_div: identity.playerDiv,
          current_q: 0,
          answers_json: { _settings: settings, _hints: { host: [], guest: [] } },
          updated_at: nowIso,
          expires_at: expiresIso,
        })
        .select("*")
        .single<BattleRoomRow>();

      if (error || !created) {
        console.error("[SobTongtin Battle-Room create] error:", error?.message);
        return NextResponse.json(
          { ok: false, error: "ไม่สามารถสร้างห้องดวลสดได้ กรุณาลองใหม่" },
          { status: 500, headers: RESPONSE_HEADERS }
        );
      }

      const res = NextResponse.json(
        {
          ok: true,
          playerId: identity.playerId,
          room: serializeRoomForClient(created, identity.playerId),
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
      if (identity.isGuest && guestCookie) {
        writeGuestQuotaCookie(
          res,
          { ...guestCookie, liveRoomMatches: guestCookie.liveRoomMatches + 1 },
          req
        );
      }
      return res;
    }

    const roomCode = String(body.roomCode || "").replace(/\D/g, "").slice(0, 6);
    if (roomCode.length !== 6) {
      return NextResponse.json(
        { ok: false, error: "กรุณากรอกรหัสห้อง 6 หลักให้ถูกต้อง" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 2: JOIN 6-DIGIT ROOM (Atomic CAS)
    // -------------------------------------------------------------------------
    if (action === "join") {
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const { data: room } = await admin
          .from("sobtongtin_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();

        if (!room) {
          return NextResponse.json(
            { ok: false, error: "ไม่พบห้องดวลรหัสนี้ หรือห้องหมดอายุแล้ว" },
            { status: 404, headers: RESPONSE_HEADERS }
          );
        }
        if (new Date(room.expires_at).getTime() < Date.now()) {
          return NextResponse.json(
            { ok: false, error: "ห้องดวลนี้หมดเวลาแล้ว กรุณาสร้างห้องใหม่" },
            { status: 410, headers: RESPONSE_HEADERS }
          );
        }
        if (room.host_id === identity.playerId || room.guest_id === identity.playerId) {
          return NextResponse.json(
            { ok: true, playerId: identity.playerId, room: serializeRoomForClient(room, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }
        if (room.status !== "waiting" || room.guest_id) {
          return NextResponse.json(
            { ok: false, error: "ห้องนี้มีผู้เล่นครบ 2 คนแล้ว" },
            { status: 409, headers: RESPONSE_HEADERS }
          );
        }

        const startAt = new Date(Date.now() + INITIAL_VS_SPLASH_MS).toISOString();
        const nextUpdatedAt = new Date().toISOString();

        const { data: updated } = await admin
          .from("sobtongtin_battle_rooms")
          .update({
            status: "playing",
            guest_id: identity.playerId,
            guest_name: identity.playerName,
            guest_div: identity.playerDiv,
            current_q: 0,
            round_started_at: startAt,
            updated_at: nextUpdatedAt,
          })
          .eq("room_code", roomCode)
          .eq("updated_at", room.updated_at) // Optimistic CAS
          .select("*")
          .maybeSingle<BattleRoomRow>();

        if (updated) {
          return NextResponse.json(
            { ok: true, playerId: identity.playerId, room: serializeRoomForClient(updated, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }
      }

      return NextResponse.json(
        { ok: false, error: "มีผู้เล่นเข้าห้องพร้อมกัน กรุณาลองอีกครั้ง" },
        { status: 409, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 3: POLL ROOM STATE (with Server-Authoritative Timeout Auto-Advance CAS)
    // -------------------------------------------------------------------------
    if (action === "poll") {
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const { data: room } = await admin
          .from("sobtongtin_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();

        if (!room) {
          return NextResponse.json(
            { ok: false, error: "ไม่พบห้องดวลนี้" },
            { status: 404, headers: RESPONSE_HEADERS }
          );
        }

        if (room.status === "playing" && room.round_started_at) {
          const settings = getRoomSettings(room);
          const roundStartMs = new Date(room.round_started_at).getTime();
          const deadlineMs =
            roundStartMs + settings.timeLimitSec * 1000 + ROUND_TIMEOUT_GRACE_MS;
          const answers: RoomAnswersMap = { ...(room.answers_json || {}) };
          const curEntry = { ...(getRoundEntry(answers, room.current_q) || {}) };

          if (Date.now() > deadlineMs && (!curEntry.host || !curEntry.guest)) {
            if (!curEntry.host) {
              curEntry.host = {
                picked: null,
                elapsedMs: settings.timeLimitSec * 1000,
                correct: false,
                points: 0,
                comboStreak: 0,
                comboBonus: 0,
              };
            }
            if (!curEntry.guest) {
              curEntry.guest = {
                picked: null,
                elapsedMs: settings.timeLimitSec * 1000,
                correct: false,
                points: 0,
                comboStreak: 0,
                comboBonus: 0,
              };
            }
            answers[String(room.current_q)] = curEntry;

            const isLast = room.current_q + 1 >= room.question_ids.length;
            const nextStatus = isLast ? "finished" : "playing";
            const nextQ = isLast ? room.current_q : room.current_q + 1;
            const nextStart = isLast
              ? room.round_started_at
              : new Date(Date.now() + AUTO_ADVANCE_REVIEW_MS).toISOString();

            const { data: advanced } = await admin
              .from("sobtongtin_battle_rooms")
              .update({
                status: nextStatus,
                current_q: nextQ,
                round_started_at: nextStart,
                answers_json: answers,
                updated_at: new Date().toISOString(),
              })
              .eq("room_code", roomCode)
              .eq("updated_at", room.updated_at) // Optimistic CAS
              .select("*")
              .maybeSingle<BattleRoomRow>();

            if (advanced) {
              return NextResponse.json(
                { ok: true, room: serializeRoomForClient(advanced, identity.playerId) },
                { status: 200, headers: RESPONSE_HEADERS }
              );
            }
            continue; // CAS conflict -> retry loop
          }
        }

        return NextResponse.json(
          { ok: true, room: serializeRoomForClient(room, identity.playerId) },
          { status: 200, headers: RESPONSE_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: false, error: "ไม่สามารถซิงก์สถานะห้องได้ชั่วคราว" },
        { status: 409, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 4: SUBMIT ROUND ANSWER (Server-Authoritative Timing + Atomic CAS)
    // -------------------------------------------------------------------------
    if (action === "answer") {
      const qIndex = Number(body.qIndex);
      const picked =
        body.selectedIndex === null || body.selectedIndex === undefined
          ? null
          : Number(body.selectedIndex);

      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const { data: room } = await admin
          .from("sobtongtin_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();

        if (!room || room.status !== "playing") {
          return NextResponse.json(
            { ok: false, error: "ห้องไม่ได้อยู่ในสถานะกำลังแข่ง" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }

        const role: "host" | "guest" | null =
          identity.playerId === room.host_id
            ? "host"
            : identity.playerId === room.guest_id
            ? "guest"
            : null;
        if (!role) {
          return NextResponse.json(
            { ok: false, error: "คุณไม่ได้เป็นผู้เล่นในห้องนี้" },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
        if (qIndex !== room.current_q) {
          return NextResponse.json(
            { ok: true, room: serializeRoomForClient(room, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }

        const settings = getRoomSettings(room);
        const answers: RoomAnswersMap = { ...(room.answers_json || {}) };
        const round = { ...(getRoundEntry(answers, qIndex) || {}) };

        if (round[role]) {
          return NextResponse.json(
            { ok: true, room: serializeRoomForClient(room, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }

        // Server-Authoritative elapsed time from round_started_at
        const startMs = room.round_started_at ? new Date(room.round_started_at).getTime() : Date.now();
        const limitMs = settings.timeLimitSec * 1000;
        const rawElapsed = Math.max(0, Date.now() - startMs);
        const inTime = rawElapsed <= limitMs + ANSWER_NETWORK_GRACE_MS;

        const qid = room.question_ids[qIndex];
        const q = qid ? getQuestionById(qid) : undefined;
        const isCorrect = Boolean(q && picked !== null && picked === q.answerIndex && inTime);
        const prevCombo = computeComboBefore(answers, role, qIndex);
        const comboStreak = isCorrect ? prevCombo + 1 : 0;
        const comboBonus = isCorrect && comboStreak >= 2 ? (comboStreak - 1) * 15 : 0;
        const speedBonus = isCorrect
          ? Math.max(0, Math.round(((limitMs - Math.min(rawElapsed, limitMs)) / limitMs) * 60))
          : 0;
        const isFinal = qIndex === room.question_ids.length - 1;
        const points = isCorrect ? (100 + speedBonus + comboBonus) * (isFinal ? 2 : 1) : 0;

        round[role] = {
          picked,
          elapsedMs: Math.min(rawElapsed, limitMs),
          correct: isCorrect,
          points,
          comboStreak,
          comboBonus,
        };
        answers[String(qIndex)] = round;

        const nextHostScore = room.host_score + (role === "host" ? points : 0);
        const nextGuestScore = room.guest_score + (role === "guest" ? points : 0);
        const bothAnswered = Boolean(round.host && round.guest);
        const isLast = qIndex + 1 >= room.question_ids.length;

        const nextStatus = bothAnswered && isLast ? "finished" : "playing";
        const nextQ = bothAnswered && !isLast ? qIndex + 1 : room.current_q;
        const nextRoundStart =
          bothAnswered && !isLast
            ? new Date(Date.now() + REVEAL_BUFFER_MS).toISOString()
            : room.round_started_at;

        const { data: updated } = await admin
          .from("sobtongtin_battle_rooms")
          .update({
            status: nextStatus,
            current_q: nextQ,
            round_started_at: nextRoundStart,
            answers_json: answers,
            host_score: nextHostScore,
            guest_score: nextGuestScore,
            updated_at: new Date().toISOString(),
          })
          .eq("room_code", roomCode)
          .eq("updated_at", room.updated_at) // Optimistic CAS
          .select("*")
          .maybeSingle<BattleRoomRow>();

        if (updated) {
          return NextResponse.json(
            { ok: true, room: serializeRoomForClient(updated, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }
      }

      return NextResponse.json(
        { ok: false, error: "ระบบกำลังบันทึกคำตอบพร้อมกัน กรุณากดส่งอีกครั้ง" },
        { status: 409, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 5: HINT 50:50 (Fair Play — max 1 hint per player per match, CAS)
    // -------------------------------------------------------------------------
    if (action === "hint") {
      const qIndex = Number(body.qIndex);
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const { data: room } = await admin
          .from("sobtongtin_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();

        if (!room || room.status !== "playing") {
          return NextResponse.json(
            { ok: false, error: "ไม่สามารถใช้ตัวช่วยในสถานะนี้ได้" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }
        const settings = getRoomSettings(room);
        if (!settings.allowHint) {
          return NextResponse.json(
            { ok: false, error: "ห้องนี้ปิดการใช้ตัวช่วย 50:50" },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }
        const role: "host" | "guest" | null =
          identity.playerId === room.host_id
            ? "host"
            : identity.playerId === room.guest_id
            ? "guest"
            : null;
        if (!role) {
          return NextResponse.json(
            { ok: false, error: "คุณไม่ได้เป็นผู้เล่นในห้องนี้" },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }

        const answers: RoomAnswersMap = { ...(room.answers_json || {}) };
        const hints: RoomHintsMap = {
          host: [...(answers._hints?.host || [])],
          guest: [...(answers._hints?.guest || [])],
        };
        const usedList = hints[role] || [];
        if (usedList.length >= FAIR_PLAY_MAX_HINTS && !usedList.includes(qIndex)) {
          return NextResponse.json(
            { ok: false, error: "ใช้สิทธิ์ตัวช่วย 50:50 ครบแล้วในแมตช์นี้" },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }

        const qid = room.question_ids[qIndex];
        const q = qid ? getQuestionById(qid) : undefined;
        if (!q) {
          return NextResponse.json(
            { ok: false, error: "ไม่พบข้อสอบ" },
            { status: 404, headers: RESPONSE_HEADERS }
          );
        }

        if (!usedList.includes(qIndex)) {
          hints[role] = [...usedList, qIndex];
          answers._hints = hints;
          const { data: updated } = await admin
            .from("sobtongtin_battle_rooms")
            .update({ answers_json: answers, updated_at: new Date().toISOString() })
            .eq("room_code", roomCode)
            .eq("updated_at", room.updated_at) // Optimistic CAS
            .select("room_code")
            .maybeSingle();
          if (!updated) continue;
        }

        const eliminatedIndices = shuffleCopy(
          [0, 1, 2, 3].filter((i) => i !== q.answerIndex)
        ).slice(0, 2);
        return NextResponse.json(
          { ok: true, eliminatedIndices },
          { status: 200, headers: RESPONSE_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: false, error: "กรุณาลองกดใช้ตัวช่วยอีกครั้ง" },
        { status: 409, headers: RESPONSE_HEADERS }
      );
    }

    // -------------------------------------------------------------------------
    // ACTION 6: REMATCH (Preserves Match Settings, Atomic CAS)
    // -------------------------------------------------------------------------
    if (action === "rematch") {
      for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
        const { data: room } = await admin
          .from("sobtongtin_battle_rooms")
          .select("*")
          .eq("room_code", roomCode)
          .maybeSingle<BattleRoomRow>();

        if (!room || room.status !== "finished") {
          return NextResponse.json(
            { ok: false, error: "ยังไม่สามารถขอแข่งใหม่ได้" },
            { status: 400, headers: RESPONSE_HEADERS }
          );
        }

        const isHost = identity.playerId === room.host_id;
        const isGuest = identity.playerId === room.guest_id;
        if (!isHost && !isGuest) {
          return NextResponse.json(
            { ok: false, error: "คุณไม่ได้เป็นผู้เล่นในห้องนี้" },
            { status: 403, headers: RESPONSE_HEADERS }
          );
        }

        const nextHostRematch = isHost ? true : room.host_rematch;
        const nextGuestRematch = isGuest ? true : room.guest_rematch;
        const bothReady = nextHostRematch && nextGuestRematch;

        const settings = getRoomSettings(room);
        const patch: Record<string, unknown> = {
          host_rematch: nextHostRematch,
          guest_rematch: nextGuestRematch,
          updated_at: new Date().toISOString(),
        };

        if (bothReady) {
          patch.status = "playing";
          patch.match_seq = room.match_seq + 1;
          patch.question_ids = pickRoomQuestionIds(room.subject, settings);
          patch.current_q = 0;
          patch.round_started_at = new Date(Date.now() + INITIAL_VS_SPLASH_MS).toISOString();
          patch.answers_json = { _settings: settings, _hints: { host: [], guest: [] } };
          patch.host_score = 0;
          patch.guest_score = 0;
          patch.host_rematch = false;
          patch.guest_rematch = false;
          patch.expires_at = new Date(Date.now() + 30 * 60_000).toISOString();
        }

        const { data: updated } = await admin
          .from("sobtongtin_battle_rooms")
          .update(patch)
          .eq("room_code", roomCode)
          .eq("updated_at", room.updated_at) // Optimistic CAS
          .select("*")
          .maybeSingle<BattleRoomRow>();

        if (updated) {
          return NextResponse.json(
            { ok: true, room: serializeRoomForClient(updated, identity.playerId) },
            { status: 200, headers: RESPONSE_HEADERS }
          );
        }
      }

      return NextResponse.json(
        { ok: false, error: "กรุณากดแข่งใหม่อีกครั้ง" },
        { status: 409, headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: `ไม่รองรับคำสั่ง '${action}'` },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[SobTongtin Battle-Room] Error:", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในห้องดวลสด" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
