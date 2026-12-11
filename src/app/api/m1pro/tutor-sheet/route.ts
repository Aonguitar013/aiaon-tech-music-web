import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getM1ProAdminWriter } from "@/utils/m1pro/adminClient";
import { getThaiDateKey, isProActive } from "@/utils/m1pro/quotaCookie";
import {
  getTutorSheetById,
  getTutorSheetByQuestionId,
  getTutorSheetBySubject,
  getTutorSheetCatalog,
  stripTutorSheetForPreview,
  type M1TutorSheet,
} from "@/data/m1pro/tutorSheets";

export const runtime = "nodejs";

const FREE_DAILY_TUTOR_SHEET_LIMIT = 3;

interface TutorSheetQuotaState {
  date: string;
  viewedIds: string[];
}

function extractTutorQuota(statsJson: unknown, today: string): TutorSheetQuotaState {
  const root =
    statsJson && typeof statsJson === "object"
      ? (statsJson as Record<string, unknown>)
      : {};
  const raw =
    root.tutorSheetQuota && typeof root.tutorSheetQuota === "object"
      ? (root.tutorSheetQuota as Record<string, unknown>)
      : {};
  if (raw.date === today && Array.isArray(raw.viewedIds)) {
    const clean = Array.from(
      new Set(raw.viewedIds.filter((x): x is string => typeof x === "string" && x.length > 0))
    );
    return { date: today, viewedIds: clean };
  }
  return { date: today, viewedIds: [] };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const catalogMode = searchParams.get("catalog") === "1";
    const sheetIdParam = searchParams.get("sheetId") || "";
    const subjectParam = searchParams.get("subject") || "";
    const qIdParam = Number(searchParams.get("qId") || "0");
    const answered = searchParams.get("answered") === "1";

    const today = getThaiDateKey();
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let tier: "guest" | "free" | "pro" = "guest";
    let statsJson: Record<string, unknown> = {};
    let quotaState: TutorSheetQuotaState = { date: today, viewedIds: [] };
    let profileExists = false;

    if (user) {
      const admin = getM1ProAdminWriter(supabase);
      const { data: profile } = await admin
        .from("m1pro_profiles")
        .select("is_pro, stats_json")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        profileExists = true;
        statsJson =
          profile.stats_json && typeof profile.stats_json === "object"
            ? { ...(profile.stats_json as Record<string, unknown>) }
            : {};
        const pro = isProActive({ is_pro: Boolean(profile.is_pro), stats_json: statsJson });
        tier = pro ? "pro" : "free";
        quotaState = extractTutorQuota(statsJson, today);
      } else {
        tier = "free";
      }
    }

    if (catalogMode) {
      return NextResponse.json({
        ok: true,
        tier,
        dailyLimit: tier === "pro" ? null : tier === "free" ? FREE_DAILY_TUTOR_SHEET_LIMIT : 0,
        usedToday: quotaState.viewedIds.length,
        remaining:
          tier === "pro"
            ? null
            : tier === "free"
              ? Math.max(0, FREE_DAILY_TUTOR_SHEET_LIMIT - quotaState.viewedIds.length)
              : 0,
        viewedIds: quotaState.viewedIds,
        canPrintPdf: tier === "pro",
        catalog: getTutorSheetCatalog(),
      });
    }

    // Resolve target sheet by qId -> sheetId -> subject
    let sheet: M1TutorSheet | undefined;
    if (Number.isFinite(qIdParam) && qIdParam > 0) {
      sheet = getTutorSheetByQuestionId(qIdParam);
    }
    if (!sheet && sheetIdParam) {
      sheet = getTutorSheetById(sheetIdParam);
    }
    if (!sheet && subjectParam) {
      sheet = getTutorSheetBySubject(subjectParam);
    }

    if (!sheet) {
      return NextResponse.json(
        {
          ok: false,
          error: "tutor_sheet_not_available",
          message: "ชีตติวสำหรับวิชานี้กำลังทยอยจัดทำ (เฟส 1 เปิดครบคณิตศาสตร์ 8 บทแล้ว)",
        },
        { status: 404 }
      );
    }

    // Guest: Preview only (coreConcept + formulas), server never leaks locked sections
    if (tier === "guest") {
      return NextResponse.json({
        ok: true,
        tier: "guest",
        locked: true,
        reason: "guest_preview",
        dailyLimit: 0,
        usedToday: 0,
        remaining: 0,
        canPrintPdf: false,
        questionFocus: null,
        sheet: stripTutorSheetForPreview(sheet),
      });
    }

    // Free Member: Up to 3 distinct sheets/day (Thailand UTC+7)
    if (tier === "free") {
      const alreadyViewed = quotaState.viewedIds.includes(sheet.id);
      if (!alreadyViewed && quotaState.viewedIds.length >= FREE_DAILY_TUTOR_SHEET_LIMIT) {
        return NextResponse.json({
          ok: true,
          tier: "free",
          locked: true,
          reason: "daily_limit_reached",
          dailyLimit: FREE_DAILY_TUTOR_SHEET_LIMIT,
          usedToday: quotaState.viewedIds.length,
          remaining: 0,
          viewedIds: quotaState.viewedIds,
          canPrintPdf: false,
          questionFocus: null,
          sheet: stripTutorSheetForPreview(sheet),
        });
      }

      if (!alreadyViewed && user) {
        const nextViewed = [...quotaState.viewedIds, sheet.id];
        quotaState = { date: today, viewedIds: nextViewed };
        const nextStats = {
          ...statsJson,
          tutorSheetQuota: quotaState,
        };
        const admin = getM1ProAdminWriter(supabase);
        if (profileExists) {
          await admin
            .from("m1pro_profiles")
            .update({ stats_json: nextStats })
            .eq("id", user.id);
        } else {
          await admin.from("m1pro_profiles").upsert(
            {
              id: user.id,
              stats_json: nextStats,
            },
            { onConflict: "id" }
          );
        }
      }

      const qFocus =
        answered && Number.isFinite(qIdParam) && qIdParam > 0
          ? sheet.questionMap[String(qIdParam)] || null
          : null;

      return NextResponse.json({
        ok: true,
        tier: "free",
        locked: false,
        reason: null,
        dailyLimit: FREE_DAILY_TUTOR_SHEET_LIMIT,
        usedToday: quotaState.viewedIds.length,
        remaining: Math.max(0, FREE_DAILY_TUTOR_SHEET_LIMIT - quotaState.viewedIds.length),
        viewedIds: quotaState.viewedIds,
        canPrintPdf: false,
        questionFocus: qFocus,
        sheet: {
          id: sheet.id,
          category: sheet.category,
          subject: sheet.subject,
          title: sheet.title,
          subtitle: sheet.subtitle,
          badge: sheet.badge,
          estimatedMinutes: sheet.estimatedMinutes,
          sections: sheet.sections,
        },
      });
    }

    // PRO Member: Unlimited + Print/PDF enabled
    const qFocus =
      answered && Number.isFinite(qIdParam) && qIdParam > 0
        ? sheet.questionMap[String(qIdParam)] || null
        : null;

    return NextResponse.json({
      ok: true,
      tier: "pro",
      locked: false,
      reason: null,
      dailyLimit: null,
      usedToday: quotaState.viewedIds.length,
      remaining: null,
      canPrintPdf: true,
      questionFocus: qFocus,
      sheet: {
        id: sheet.id,
        category: sheet.category,
        subject: sheet.subject,
        title: sheet.title,
        subtitle: sheet.subtitle,
        badge: sheet.badge,
        estimatedMinutes: sheet.estimatedMinutes,
        sections: sheet.sections,
      },
    });
  } catch (err) {
    console.error("[m1pro/tutor-sheet] Error:", err);
    return NextResponse.json(
      { ok: false, error: "internal_error", message: "ไม่สามารถโหลดชีตติวได้ชั่วคราว" },
      { status: 500 }
    );
  }
}
