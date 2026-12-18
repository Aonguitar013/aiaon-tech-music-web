import { NextRequest, NextResponse } from "next/server";
import { getOmrExamMeta } from "@/data/omrDemoExam";
import { getServerOmrQuestions } from "@/data/omrExamBank.server";

interface FocusIncidentPayload {
  id: number;
  timeText: string;
  reason: string;
  awaySeconds: number;
}

interface SubmitExamBody {
  examSlug?: string;
  roomCode?: string;
  classroom?: string;
  studentNumber?: string;
  studentId?: string;
  studentName?: string;
  /** Map of original Question ID (e.g. "Q01") -> selected choice ID (e.g. "c1") */
  answersByQuestionId?: Record<string, string>;
  incidents?: FocusIncidentPayload[];
  elapsedSeconds?: number;
  submitReason?: "manual" | "timeout" | "locked";
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SubmitExamBody;
    const examMeta = getOmrExamMeta(body.examSlug);
    if (!examMeta) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบชุดข้อสอบที่ระบุ" },
        { status: 404 }
      );
    }
    const serverQuestions = getServerOmrQuestions(examMeta.examSlug);

    const roomCode = String(body.roomCode ?? "").trim().toUpperCase();
    const classroom = String(body.classroom ?? "").trim();
    const studentNumber = String(body.studentNumber ?? "").trim();
    const studentId = String(body.studentId ?? "").trim();
    const studentName = String(body.studentName ?? "").trim();
    const answersMap = body.answersByQuestionId ?? {};
    const incidents = Array.isArray(body.incidents) ? body.incidents : [];
    const elapsedSeconds = Math.max(0, Math.round(Number(body.elapsedSeconds) || 0));
    const submitReason =
      body.submitReason === "timeout" || body.submitReason === "locked"
        ? body.submitReason
        : "manual";

    // Basic validation
    if (!roomCode || !classroom || !studentNumber || !studentName) {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลผู้เข้าสอบไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    if (!/^[0-9]{5}$/.test(studentId)) {
      return NextResponse.json(
        { ok: false, error: "รหัสนักเรียนต้องเป็นตัวเลข 5 หลัก" },
        { status: 400 }
      );
    }

    // Zero-Trust Server-Side Grading (immune to client tampering & choice shuffling)
    let totalScore = 0;
    let part1Score = 0;
    let part2Score = 0;

    serverQuestions.forEach((q, idx) => {
      const chosenId = answersMap[q.id];
      if (chosenId && chosenId === q.correctChoiceId) {
        totalScore += 1;
        if (idx < 10) {
          part1Score += 1;
        } else {
          part2Score += 1;
        }
      }
    });

    const focusSummary =
      incidents.length === 0
        ? "ปกติ (ไม่พบการหลุดจอ)"
        : incidents
            .map((inc) => `#${inc.id} ${inc.timeText} (${inc.awaySeconds}วิ: ${inc.reason})`)
            .join(" | ");

    const submitReasonTh =
      submitReason === "timeout"
        ? "หมดเวลา (เก็บอัตโนมัติ)"
        : submitReason === "locked"
        ? "ส่งจากสถานะล็อก"
        : "ส่งด้วยตนเอง";

    const submittedAtIso = new Date().toISOString();

    const webhookUrl =
      examMeta.examSlug === "m2-talent"
        ? process.env.EXAM_M2_TALENT_GAS_WEBHOOK_URL?.trim() ||
          process.env.EXAM_GAS_WEBHOOK_URL?.trim()
        : process.env.EXAM_GAS_WEBHOOK_URL?.trim();
    const webhookSecret = process.env.EXAM_GAS_SECRET?.trim() ?? "";
    const targetSheetName =
      examMeta.examSlug === "m2-talent"
        ? "OMR_MIDTERM_M2_TALENT_2569"
        : "OMR_MIDTERM_2569";

    // Forward to Google Apps Script Webhook if configured
    if (webhookUrl) {
      const payload = {
        secret: webhookSecret,
        submittedAt: submittedAtIso,
        examSlug: examMeta.examSlug,
        sheetName: targetSheetName,
        roomCode,
        examCode: examMeta.examCode,
        classroom,
        studentNumber,
        studentId,
        studentName,
        totalScore,
        maxScore: examMeta.totalPoints,
        part1Score,
        part2Score,
        answeredCount: Object.keys(answersMap).length,
        elapsedSeconds,
        focusStrikes: incidents.length,
        focusSummary,
        submitReason: submitReasonTh,
      };

      const gasRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        redirect: "follow",
        cache: "no-store",
      });

      const rawText = await gasRes.text();
      let gasJson: { ok?: boolean; duplicate?: boolean; message?: string; error?: string } = {};
      try {
        gasJson = JSON.parse(rawText);
      } catch {
        // GAS sometimes returns HTML if deployment access isn't set to "Anyone"
        return NextResponse.json(
          {
            ok: false,
            syncedToSheet: false,
            error: "Google Apps Script ตอบกลับไม่ใช่ JSON (ตรวจสอบสิทธิ์ Deploy เป็น Anyone)",
          },
          { status: 502 }
        );
      }

      if (!gasRes.ok || gasJson.ok === false) {
        return NextResponse.json(
          {
            ok: false,
            syncedToSheet: false,
            error: gasJson.error || "ไม่สามารถบันทึกลง Google Sheet ได้",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        syncedToSheet: true,
        duplicate: Boolean(gasJson.duplicate),
        submittedAt: submittedAtIso,
        message: gasJson.message || "บันทึกคะแนนลง Google Sheet เรียบร้อยแล้ว",
        // Only reveal score to client if exam allows it
        ...(examMeta.showAnswersAfterSubmit
          ? { totalScore, part1Score, part2Score, maxScore: examMeta.totalPoints }
          : {}),
      });
    }

    // Webhook not configured yet — succeed in local preview mode
    return NextResponse.json({
      ok: true,
      syncedToSheet: false,
      duplicate: false,
      submittedAt: submittedAtIso,
      message: "โหมดทดสอบ (ยังไม่ได้ตั้งค่า EXAM_GAS_WEBHOOK_URL ใน .env.local)",
      ...(examMeta.showAnswersAfterSubmit
        ? { totalScore, part1Score, part2Score, maxScore: examMeta.totalPoints }
        : {}),
    });
  } catch (err) {
    console.error("[/api/exam/submit] Error:", err);
    return NextResponse.json(
      { ok: false, syncedToSheet: false, error: "เกิดข้อผิดพลาดในการส่งกระดาษคำตอบ" },
      { status: 500 }
    );
  }
}
