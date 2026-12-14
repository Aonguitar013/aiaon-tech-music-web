import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import { NO_STORE_HEADERS } from "@/utils/tgatpro/quotaCookie";
import {
  getShortNoteConfig,
  isShortNoteUnlockedInStats,
} from "@/data/arena-shortnotes";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    const config = getShortNoteConfig(slug);
    if (!config) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบไฟล์ชีตสรุปลายมือที่ร้องขอครับ" },
        { status: 404, headers: RESPONSE_HEADERS }
      );
    }

    // 1. Strict Authentication Check
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { ok: false, error: "กรุณาเข้าสู่ระบบก่อนดาวน์โหลดไฟล์ PDF ฉบับเต็มครับ" },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    // 2. Strict Server-Side Entitlement Check
    const dbReader = getTGATProAdminWriter(supabase);
    const { data: profile } = await dbReader
      .from(config.profileTable)
      .select("stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ stats_json?: Record<string, unknown> | null }>();

    const unlocked = isShortNoteUnlockedInStats(
      profile?.stats_json,
      config.shortnoteId
    );

    if (!unlocked) {
      return NextResponse.json(
        {
          ok: false,
          error: "บัญชีนี้ยังไม่ได้ปลดล็อกชีตสรุปลายมือชุดนี้ กรุณาปลดล็อกก่อนดาวน์โหลดครับ",
        },
        { status: 403, headers: RESPONSE_HEADERS }
      );
    }

    // 3. Stream Private PDF from non-public directory (Zero Public URL Leak)
    const pdfPath = path.join(
      process.cwd(),
      "src",
      "private_assets",
      "shortnotes",
      config.pdfFileName
    );

    if (!fs.existsSync(pdfPath)) {
      console.error("[Arena ShortNote Download] Missing PDF:", pdfPath);
      return NextResponse.json(
        {
          ok: false,
          error: "ไม่พบไฟล์ต้นฉบับบนเซิร์ฟเวอร์ กรุณาทัก LINE @deu6776s เพื่อรับไฟล์ทันทีครับ",
        },
        { status: 404, headers: RESPONSE_HEADERS }
      );
    }

    const pdfBuffer = fs.readFileSync(pdfPath);
    const inlineMode = req.nextUrl.searchParams.get("view") === "inline";
    const disposition = inlineMode ? "inline" : "attachment";

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        ...RESPONSE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${config.downloadDisplayName}"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (err) {
    console.error("[Arena ShortNote Download API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถดาวน์โหลดไฟล์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งครับ" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
