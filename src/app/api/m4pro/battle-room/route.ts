import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import {
  CORE_QUESTIONS,
  getQuestionById,
  stripAnswer,
  type M4Question,
} from "@/data/m4pro/questions";

export const runtime = "nodejs";

const BATTLE_QUESTION_COUNT = 5;
const QUESTION_TIME_LIMIT_MS = 15_000;

interface RoundAnswerEntry {
  picked: number | null;
  elapsedMs: number;
  correct: boolean;
  points: number;
  comboStreak: number;
  comboBonus: number;
}

interface RoomAnswersMap {
  [qIdx: string]: {
    host?: RoundAnswerEntry;
    guest?: RoundAnswerEntry;
  };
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

function getPoolBySubject(subject: string): M4Question[] {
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

function pickRandomQuestionIds(subject: string): number[] {
  const pool = [...getPoolBySubject(subject)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, BATTLE_QUESTION_COUNT).map((q) => q.id);
}

function computeSpeedPoints(isCorrect: boolean, elapsedMs: number): number {
  if (!isCorrect) return 0;
  const clamped = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Math.floor(elapsedMs)));
  const speedRatio = Math.max(0, 1 - clamped / QUESTION_TIME_LIMIT_MS);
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

function buildClientSnapshot(room: BattleRoomRow, playerId: string) {
  const role: "host" | "guest" = room.host_id === playerId ? "host" : "guest";
  const oppRole: "host" | "guest" = role === "host" ? "guest" : "host";
  const answers: RoomAnswersMap =
    room.answers_json && typeof room.answers_json === "object" ? room.answers_json : {};

  const qs = (Array.isArray(room.question_ids) ? room.question_ids : [])
    .map((id) => getQuestionById(Number(id)))
    .filter((x): x is M4Question => Boolean(x));

  const curKey = String(room.current_q);
  const curRound = answers[curKey] || {};
  const myRound = curRound[role] || null;
  const oppRound = curRound[oppRole] || null;
  const bothAnsweredCurrent = Boolean(myRound && oppRound);

  // Compute correct counts
  let myCorrect = 0;
  let oppCorrect = 0;
  for (let i = 0; i < BATTLE_QUESTION_COUNT; i++) {
    const r = answers[String(i)];
    if (r?.[role]?.correct) myCorrect += 1;
    if (r?.[oppRole]?.correct) oppCorrect += 1;
  }

  return {
    roomCode: room.room_code,
    status: room.status,
    subject: room.subject,
    matchSeq: room.match_seq || 1,
    role,
    currentQ: room.current_q,
    timeLimitMs: QUESTION_TIME_LIMIT_MS,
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
    myCurrentAnswer: myRound,
    oppAnsweredCurrent: Boolean(oppRound),
    oppCurrentPoints: bothAnsweredCurrent && oppRound ? oppRound.points : null,
    bothAnsweredCurrent,
    questions: room.status !== "waiting" ? qs.map(stripAnswer) : [],
  };
}

// ============================================================================
// GET /api/m4pro/battle-room?code=482910&playerId=...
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

    const { data: room, error } = await admin
      .from("m4pro_battle_rooms")
      .select("*")
      .eq("room_code", code)
      .maybeSingle<BattleRoomRow>();

    if (error) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบตารางห้องดวลสด (กรุณารัน SQL m4pro_battle_rooms ใน Supabase ก่อนครับ)" },
        { status: 500 }
      );
    }
    if (!room) {
      return NextResponse.json({ ok: false, error: "ไม่พบห้องดวลรหัสนี้ หรือห้องหมดอายุแล้ว" }, { status: 404 });
    }
    if (new Date(room.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "ห้องดวลนี้หมดอายุแล้ว กรุณาสร้างห้องใหม่ครับ" }, { status: 410 });
    }
    if (room.host_id !== playerId && room.guest_id !== playerId) {
      return NextResponse.json({ ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" }, { status: 403 });
    }

    return NextResponse.json(
      { ok: true, room: buildClientSnapshot(room, playerId) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[M4Pro Battle Room GET] Error:", err);
    return NextResponse.json({ ok: false, error: "เชื่อมต่อห้องดวลสดไม่สำเร็จ" }, { status: 500 });
  }
}

// ============================================================================
// POST /api/m4pro/battle-room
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
    // 1. CREATE 6-DIGIT ROOM (HOST)
    // -----------------------------------------------------
    if (action === "create") {
      const subject = String(body.subject || "all").trim();
      const hostName = sanitizeName(body.playerName, "เจ้าห้อง ม.4");
      const hostDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));
      const qIds = pickRandomQuestionIds(subject);

      // Clean up expired rooms opportunistically (non-blocking)
      void admin.from("m4pro_battle_rooms").delete().lt("expires_at", new Date().toISOString());

      let created: BattleRoomRow | null = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const roomCode = generate6DigitCode();
        const { data, error } = await admin
          .from("m4pro_battle_rooms")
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
            answers_json: {},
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
        // If table doesn't exist yet, surface a clear setup message
        if (error && error.code === "42P01") {
          return NextResponse.json(
            { ok: false, error: "ยังไม่ได้รัน SQL สร้างตาราง m4pro_battle_rooms ใน Supabase ครับ" },
            { status: 500 }
          );
        }
      }

      if (!created) {
        return NextResponse.json({ ok: false, error: "สร้างห้องดวลสดไม่สำเร็จ กรุณาลองใหม่" }, { status: 500 });
      }

      return NextResponse.json(
        { ok: true, room: buildClientSnapshot(created, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // All remaining actions require roomCode
    const roomCode = String(body.roomCode || "").replace(/\D/g, "").slice(0, 6);
    if (roomCode.length !== 6) {
      return NextResponse.json({ ok: false, error: "กรุณากรอกรหัสห้อง 6 หลักให้ครบครับ" }, { status: 400 });
    }

    const { data: room, error: fetchErr } = await admin
      .from("m4pro_battle_rooms")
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
    // 2. JOIN 6-DIGIT ROOM (GUEST)
    // -----------------------------------------------------
    if (action === "join") {
      if (room.host_id === playerId) {
        return NextResponse.json(
          { ok: true, room: buildClientSnapshot(room, playerId) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
      if (room.guest_id && room.guest_id !== playerId) {
        return NextResponse.json({ ok: false, error: "ห้องนี้มีผู้เล่นครบ 2 คนแล้วครับ!" }, { status: 409 });
      }

      const guestName = sanitizeName(body.playerName, "ผู้ท้าชิง ม.4");
      const guestDiv = Math.max(1, Math.min(5, Math.floor(Number(body.playerDiv) || 5)));

      const { data: updated, error: updErr } = await admin
        .from("m4pro_battle_rooms")
        .update({
          guest_id: playerId,
          guest_name: guestName,
          guest_div: guestDiv,
          status: "playing",
          current_q: 0,
          round_started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("room_code", roomCode)
        .select("*")
        .single<BattleRoomRow>();

      if (updErr || !updated) {
        return NextResponse.json({ ok: false, error: "เข้าห้องดวลไม่สำเร็จ กรุณาลองใหม่" }, { status: 500 });
      }

      return NextResponse.json(
        { ok: true, room: buildClientSnapshot(updated, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // Verify membership for playing actions
    const role: "host" | "guest" | null =
      room.host_id === playerId ? "host" : room.guest_id === playerId ? "guest" : null;
    if (!role) {
      return NextResponse.json({ ok: false, error: "คุณไม่ได้อยู่ในห้องดวลนี้" }, { status: 403 });
    }

    // -----------------------------------------------------
    // 3. HINT (CHEEKY MASCOT 50:50 INSIDE LIVE ROOM)
    // -----------------------------------------------------
    if (action === "hint") {
      const qIndex = Math.max(0, Math.min(BATTLE_QUESTION_COUNT - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }
      const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== q.answerIndex);
      for (let i = wrongIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
      }
      const eliminatedIndices = wrongIndices.slice(0, 2).sort((a, b) => a - b);
      const quips = [
        "ชู่วว! แอบใบ้ให้เงียบๆ อย่าให้เพื่อนอีกฝั่งรู้! ตัดช้อยส์หลอกทิ้งให้ 2 ข้อละ!",
        "ดวลสดกับเพื่อนห้ามแพ้นะพี่! อ่ะ เอา 50:50 ไปเลย จิ้มให้ไวกว่ามัน!",
        "เอ๊าา ข้อนี้เพื่อนก็น่าจะงงเหมือนกัน! ตัดออกให้ 2 ตัวละ รีบชิงแต้มเร็ว!"
      ];
      const quip = quips[Math.floor(Math.random() * quips.length)];
      const rawRef = (q.legalRef || "").trim();
      const clueText = rawRef
        ? `จุดโฟกัส: ${rawRef.slice(0, 88)}`
        : `โฟกัสคีย์เวิร์ดหลักของวิชา${q.category || "ม.4"} แล้วเทียบ 2 ช้อยส์ที่เหลือ!`;

      return NextResponse.json(
        { ok: true, eliminatedIndices, quip, clueText },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 4. ANSWER QUESTION IN LIVE ROOM
    // -----------------------------------------------------
    if (action === "answer") {
      const qIndex = Math.max(0, Math.min(BATTLE_QUESTION_COUNT - 1, Math.floor(Number(body.qIndex) || 0)));
      const qId = Number((room.question_ids || [])[qIndex]);
      const q = getQuestionById(qId);
      if (!q) {
        return NextResponse.json({ ok: false, error: "ไม่พบข้อสอบ" }, { status: 404 });
      }

      const selectedIndex =
        body.selectedIndex === null || body.selectedIndex === undefined
          ? null
          : Number(body.selectedIndex);
      const elapsedMs = Math.max(400, Math.min(QUESTION_TIME_LIMIT_MS, Number(body.elapsedMs) || QUESTION_TIME_LIMIT_MS));
      const prevCombo = Math.max(0, Math.min(4, Math.floor(Number(body.prevCombo) || 0)));

      const answers: RoomAnswersMap =
        room.answers_json && typeof room.answers_json === "object"
          ? JSON.parse(JSON.stringify(room.answers_json))
          : {};
      const key = String(qIndex);
      if (!answers[key]) answers[key] = {};

      // Idempotent guard: if already answered this question, return existing grade
      let myEntry = answers[key][role];
      if (!myEntry) {
        const isCorrect = selectedIndex !== null && selectedIndex === q.answerIndex;
        const comboStreak = isCorrect ? prevCombo + 1 : 0;
        const comboBonus = isCorrect ? getComboBonus(comboStreak) : 0;
        const points = computeSpeedPoints(isCorrect, elapsedMs) + comboBonus;
        myEntry = { picked: selectedIndex, elapsedMs, correct: isCorrect, points, comboStreak, comboBonus };
        answers[key][role] = myEntry;
      }

      // Recalculate totals cleanly from answers map
      let hostScore = 0;
      let guestScore = 0;
      let allFiveFinished = true;
      for (let i = 0; i < BATTLE_QUESTION_COUNT; i++) {
        const r = answers[String(i)];
        if (r?.host) hostScore += r.host.points || 0;
        if (r?.guest) guestScore += r.guest.points || 0;
        if (!r?.host || !r?.guest) allFiveFinished = false;
      }

      const nextStatus: "playing" | "finished" = allFiveFinished ? "finished" : "playing";

      const { data: updated, error: updErr } = await admin
        .from("m4pro_battle_rooms")
        .update({
          answers_json: answers,
          host_score: hostScore,
          guest_score: guestScore,
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("room_code", roomCode)
        .select("*")
        .single<BattleRoomRow>();

      if (updErr || !updated) {
        return NextResponse.json({ ok: false, error: "บันทึกคำตอบไม่สำเร็จ" }, { status: 500 });
      }

      return NextResponse.json(
        {
          ok: true,
          isCorrect: myEntry.correct,
          answerIndex: q.answerIndex,
          playerPoints: myEntry.points,
          comboStreak: myEntry.comboStreak,
          comboBonus: myEntry.comboBonus,
          legalRef: q.legalRef,
          aiExplanation: q.aiExplanation,
          room: buildClientSnapshot(updated, playerId),
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 5. ADVANCE TO NEXT QUESTION (IDEMPOTENT)
    // -----------------------------------------------------
    if (action === "advance") {
      const fromQ = Math.max(0, Math.min(BATTLE_QUESTION_COUNT - 1, Math.floor(Number(body.fromQ) || 0)));
      if (room.current_q === fromQ && fromQ < BATTLE_QUESTION_COUNT - 1) {
        const { data: updated } = await admin
          .from("m4pro_battle_rooms")
          .update({
            current_q: fromQ + 1,
            round_started_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("room_code", roomCode)
          .eq("current_q", fromQ)
          .select("*")
          .maybeSingle<BattleRoomRow>();

        return NextResponse.json(
          { ok: true, room: buildClientSnapshot(updated || room, playerId) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
      return NextResponse.json(
        { ok: true, room: buildClientSnapshot(room, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // -----------------------------------------------------
    // 6. REMATCH IN SAME ROOM (eFootball Instant Rematch!)
    // -----------------------------------------------------
    if (action === "rematch") {
      const nextHostRematch = role === "host" ? true : room.host_rematch;
      const nextGuestRematch = role === "guest" ? true : room.guest_rematch;

      let patch: Record<string, unknown> = {
        host_rematch: nextHostRematch,
        guest_rematch: nextGuestRematch,
        updated_at: new Date().toISOString(),
      };

      if (nextHostRematch && nextGuestRematch) {
        // Both agreed! Deal 5 fresh questions & start Match #N+1 immediately!
        patch = {
          status: "playing",
          match_seq: (room.match_seq || 1) + 1,
          question_ids: pickRandomQuestionIds(room.subject || "all"),
          current_q: 0,
          round_started_at: new Date().toISOString(),
          answers_json: {},
          host_score: 0,
          guest_score: 0,
          host_rematch: false,
          guest_rematch: false,
          expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
          updated_at: new Date().toISOString(),
        };
      }

      const { data: updated, error: updErr } = await admin
        .from("m4pro_battle_rooms")
        .update(patch)
        .eq("room_code", roomCode)
        .select("*")
        .single<BattleRoomRow>();

      if (updErr || !updated) {
        return NextResponse.json({ ok: false, error: "ไม่สามารถขอแก้มือได้ กรุณาลองใหม่" }, { status: 500 });
      }

      return NextResponse.json(
        { ok: true, room: buildClientSnapshot(updated, playerId) },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json({ ok: false, error: "action ไม่ถูกต้อง" }, { status: 400 });
  } catch (err) {
    console.error("[M4Pro Battle Room POST] Error:", err);
    return NextResponse.json({ ok: false, error: "เกิดข้อผิดพลาดในระบบห้องดวลสด" }, { status: 500 });
  }
}
