import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import { NO_STORE_HEADERS } from "@/utils/tgatpro/quotaCookie";
import {
  getShortNoteConfig,
  isProfileProActive,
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
        { ok: false, error: "ไม่พบข้อมูลชีตสรุปลายมือสำหรับสนามสอบนี้ครับ" },
        { status: 404, headers: RESPONSE_HEADERS }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let isPro = false;
    let unlocked = false;
    let displayName = "";

    if (user) {
      const dbReader = getTGATProAdminWriter(supabase);
      const { data: profile } = await dbReader
        .from(config.profileTable)
        .select("is_pro, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      if (profile) {
        isPro = isProfileProActive(profile);
        displayName = profile.display_name || "";
        unlocked = isShortNoteUnlockedInStats(profile.stats_json, config.shortnoteId);
      }
    }

    const activePriceThb = isPro ? config.proPriceThb : config.standardPriceThb;
    const activePlanId = isPro ? "shortnote_39" : "shortnote_49";

    return NextResponse.json(
      {
        ok: true,
        slug: config.slug,
        shortnoteId: config.shortnoteId,
        arenaName: config.arenaName,
        arenaUrl: config.arenaUrl,
        title: config.title,
        shortTitle: config.shortTitle,
        subtitle: config.subtitle,
        badge: config.badge,
        mascotName: config.mascotName,
        mascotImage: config.mascotImage,
        accentColor: config.accentColor,
        accentDark: config.accentDark,
        accentSoftBg: config.accentSoftBg,
        accentBorder: config.accentBorder,
        pagesCount: config.pagesCount,
        previewImages: config.previewImages,
        highlights: config.highlights,
        lockedPageTitles: config.lockedPageTitles,
        authenticated: Boolean(user),
        userEmail: user?.email || "",
        displayName,
        isPro,
        unlocked,
        pricing: {
          standardPriceThb: config.standardPriceThb,
          proPriceThb: config.proPriceThb,
          activePriceThb,
          activePlanId,
          promptPayNumber: config.promptPayNumber,
        },
        downloadUrl: unlocked
          ? `/api/arenas/shortnote/download?slug=${encodeURIComponent(config.slug)}`
          : null,
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[Arena ShortNote Status API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดข้อมูลชีตสรุปลายมือได้ในขณะนี้ กรุณาลองใหม่อีกครั้งครับ" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
