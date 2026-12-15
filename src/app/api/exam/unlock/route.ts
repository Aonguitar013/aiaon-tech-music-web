import { NextRequest, NextResponse } from "next/server";
import { verifyTeacherUnlockPin } from "@/data/omrExamBank.server";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { pin?: string };
    const pin = String(body.pin ?? "");

    if (!verifyTeacherUnlockPin(pin)) {
      return NextResponse.json(
        { ok: false, error: "รหัสครูผู้คุมสอบไม่ถูกต้อง กรุณาติดต่อครูผู้คุมสอบ" },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถตรวจสอบรหัสปลดล็อกได้" },
      { status: 500 }
    );
  }
}
