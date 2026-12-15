import { NextRequest, NextResponse } from "next/server";
import type { PublicOmrQuestion } from "@/data/omrDemoExam";
import { SERVER_OMR_QUESTIONS, verifyExamPasscode } from "@/data/omrExamBank.server";

interface AccessRequestBody {
  roomCode?: string;
  classroom?: string;
  studentNumber?: string;
  studentId?: string;
  studentName?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AccessRequestBody;
    const roomCode = String(body.roomCode ?? "").trim();
    const classroom = String(body.classroom ?? "").trim();
    const studentNumber = String(body.studentNumber ?? "").trim();
    const studentId = String(body.studentId ?? "").trim();
    const studentName = String(body.studentName ?? "").trim();

    if (!classroom || !studentNumber || !studentName) {
      return NextResponse.json(
        { ok: false, error: "กรุณากรอกข้อมูลผู้เข้าสอบให้ครบถ้วน" },
        { status: 400 }
      );
    }

    if (!/^[0-9]{5}$/.test(studentId)) {
      return NextResponse.json(
        { ok: false, error: "กรุณากรอกรหัสนักเรียน 5 หลัก (เฉพาะตัวเลข)" },
        { status: 400 }
      );
    }

    const check = verifyExamPasscode(roomCode, classroom);
    if (!check.allowed) {
      return NextResponse.json(
        { ok: false, error: check.error || "รหัสเข้าห้องสอบไม่ถูกต้อง" },
        { status: 403 }
      );
    }

    // Strip answer keys & explanations before sending questions to the browser
    const publicQuestions: PublicOmrQuestion[] = SERVER_OMR_QUESTIONS.map((q) => ({
      id: q.id,
      topic: q.topic,
      prompt: q.prompt,
      choices: q.choices,
    }));

    return NextResponse.json({
      ok: true,
      questions: publicQuestions,
    });
  } catch (err) {
    console.error("[/api/exam/access] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถตรวจสอบรหัสเข้าห้องสอบได้ กรุณาลองใหม่" },
      { status: 500 }
    );
  }
}
