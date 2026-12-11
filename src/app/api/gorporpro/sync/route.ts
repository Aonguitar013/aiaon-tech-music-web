import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getGorPorProAdminWriter } from "@/utils/gorporpro/adminClient";
import { extractUnlockedMajors } from "@/data/gorporpro/majors";
import {
  GUEST_DAILY_SINGLE_LIMIT,
  GUEST_LIVE_ROOM_MAX_MATCHES,
  computeEffectiveStudyStreak,
  extractServerAnsweredToday,
  getProDaysLeft,
  getProExpiresAt,
  getThaiDateKey,
  isProActive,
  readGuestQuotaCookie,
} from "@/utils/gorporpro/quotaCookie";

interface GorPorProProfileRow {
  user_id: string;
  display_name: string;
  major: string;
  area: string;
  is_pro: boolean;
  credits: number;
  daily_quota_date: string | null;
  daily_quota_left: number;
  stats_json: { answered?: number; correct?: number; streak?: number };
  wrong_bank_json: Record<string, number>;
  bookmarks_json: Array<string | number>;
  subject_stats_json: Record<string, { ok: number; n: number }>;
  updated_at: string;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      const guestCookie = readGuestQuotaCookie(request);
      const guestQuotaLeft = Math.max(
        0,
        GUEST_DAILY_SINGLE_LIMIT - guestCookie.singleIds.length
      );
      const guestLiveRoomLeft = Math.max(
        0,
        GUEST_LIVE_ROOM_MAX_MATCHES - (guestCookie.liveRoomMatches || 0)
      );
      return NextResponse.json(
        {
          authenticated: false,
          guestQuotaLeft,
          guestQuotaMax: GUEST_DAILY_SINGLE_LIMIT,
          guestLiveRoomLeft,
          guestAnsweredTodayIds: guestCookie.singleIds.map(String),
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const googleName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email?.split("@")[0] ||
      "ผู้เตรียมสอบ ก.พ.";
    const avatarUrl =
      (user.user_metadata?.avatar_url as string | undefined) ||
      (user.user_metadata?.picture as string | undefined) ||
      null;
    const providersList = Array.isArray(user.app_metadata?.providers)
      ? (user.app_metadata.providers as string[])
      : [];
    const authProvider: "line" | "google" | "email" =
      user.user_metadata?.auth_provider === "line" ||
      Boolean(user.email?.endsWith("@line.aiaon.tech"))
        ? "line"
        : user.app_metadata?.provider === "google" ||
          providersList.includes("google") ||
          Boolean(avatarUrl && avatarUrl.includes("googleusercontent.com"))
        ? "google"
        : "email";

    const userPayload = {
      id: user.id,
      email: user.email,
      name: googleName,
      avatarUrl,
      provider: authProvider,
    };

    const { data: existing, error: fetchError } = await supabase
      .from("gorporpro_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle<GorPorProProfileRow>();

    if (fetchError) {
      console.error("GorPorPro GET sync error:", fetchError.message);
      return NextResponse.json(
        {
          authenticated: true,
          syncReady: false,
          user: userPayload,
          profile: null,
        },
        { status: 200 }
      );
    }

    if (existing) {
      const today = getThaiDateKey();
      const activePro = isProActive(existing);
      const proExpiresAt = getProExpiresAt(existing.stats_json);
      const proDaysLeft = getProDaysLeft(existing);
      const statsObj =
        existing.stats_json && typeof existing.stats_json === "object"
          ? (existing.stats_json as Record<string, unknown>)
          : {};
      const rawAi =
        statsObj.aiQuota && typeof statsObj.aiQuota === "object"
          ? (statsObj.aiQuota as Record<string, unknown>)
          : {};
      const aiUsed =
        rawAi.date === today ? Math.max(0, Math.floor(Number(rawAi.count) || 0)) : 0;
      const aiLimit = activePro ? 30 : 3;
      const streakInfo = computeEffectiveStudyStreak(existing.stats_json, today);

      return NextResponse.json(
        {
          authenticated: true,
          syncReady: true,
          user: userPayload,
          profile: {
            ...existing,
            is_pro: activePro,
            pro_expires_at: proExpiresAt,
            pro_days_left: proDaysLeft,
            trial_mock_used: Boolean(statsObj.trialMockUsed),
            ai_quota: {
              used: aiUsed,
              limit: aiLimit,
              remaining: Math.max(0, aiLimit - aiUsed),
            },
            streak_info: streakInfo,
          },
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // Create initial profile row on first GorPorPro visit after login
    const today = getThaiDateKey();
    const dbWriter = getGorPorProAdminWriter(supabase);
    const { data: created, error: insertError } = await dbWriter
      .from("gorporpro_profiles")
      .insert({
        user_id: user.id,
        display_name: googleName,
        daily_quota_date: today,
        daily_quota_left: 15,
      })
      .select("*")
      .single<GorPorProProfileRow>();

    if (insertError) {
      console.error("GorPorPro profile insert error:", insertError.message);
      return NextResponse.json({
        authenticated: true,
        syncReady: false,
        user: userPayload,
        profile: null,
      });
    }

    return NextResponse.json({
      authenticated: true,
      syncReady: true,
      user: userPayload,
      profile: created,
    });
  } catch (err) {
    console.error("GorPorPro GET sync unexpected error:", err);
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    // Read existing row to protect server-owned privileges (is_pro, credits, daily_quota_left, unlocked_majors, answered_today) from client inflation
    const { data: current } = await supabase
      .from("gorporpro_profiles")
      .select("is_pro, credits, daily_quota_date, daily_quota_left, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{
        is_pro: boolean;
        credits: number;
        daily_quota_date: string | null;
        daily_quota_left: number;
        stats_json?: unknown;
      }>();

    const today = getThaiDateKey();
    const serverUnlockedMajors = extractUnlockedMajors(current?.stats_json);
    const serverAnsweredToday = extractServerAnsweredToday(
      current?.stats_json,
      today
    );
    const existingStats =
      current?.stats_json && typeof current.stats_json === "object"
        ? (current.stats_json as Record<string, unknown>)
        : {};
    const incomingStats =
      body.stats_json && typeof body.stats_json === "object"
        ? (body.stats_json as Record<string, unknown>)
        : { answered: 0, correct: 0, streak: 1 };
    // Lock and preserve all server-owned fields in stats_json so client sync can never overwrite them
    const safeStatsJson: Record<string, unknown> = {
      ...incomingStats,
      unlocked_majors: serverUnlockedMajors,
      answered_today: { date: today, ids: serverAnsweredToday },
    };
    for (const protectedKey of [
      "proExpiresAt",
      "lastProPlan",
      "lastProPaidAt",
      "aiQuota",
      "trialMockUsed",
      "trialMockUsedAt",
      "battle",
      "streak",
      "lastStreakDate",
      "streakMilestones",
    ]) {
      if (existingStats[protectedKey] !== undefined) {
        safeStatsJson[protectedKey] = existingStats[protectedKey];
      } else {
        delete safeStatsJson[protectedKey];
      }
    }

    const serverQuotaLeft =
      current && current.daily_quota_date === today
        ? Math.max(0, Math.min(15, Math.floor(current.daily_quota_left)))
        : 15;
    const requestedQuotaLeft =
      typeof body.daily_quota_left === "number"
        ? Math.max(0, Math.min(15, Math.floor(body.daily_quota_left)))
        : serverQuotaLeft;
    const safeQuotaLeft = Math.min(serverQuotaLeft, requestedQuotaLeft);

    // Allow client to decrement credits as questions are consumed, never inflate above current server credits
    const serverCredits = current?.credits ?? 0;
    const requestedCredits =
      typeof body.credits === "number"
        ? Math.max(0, Math.floor(body.credits))
        : serverCredits;
    const safeCredits = Math.min(serverCredits, requestedCredits);

    const payload = {
      user_id: user.id,
      display_name:
        typeof body.display_name === "string" && body.display_name.trim()
          ? body.display_name.trim().slice(0, 80)
          : "ผู้เตรียมสอบ ก.พ.",
      major:
        typeof body.major === "string" && body.major.trim()
          ? body.major.trim().slice(0, 60)
          : "ปริญญาตรี",
      area:
        typeof body.area === "string" && body.area.trim()
          ? body.area.trim().slice(0, 80)
          : "สอบ ก.พ. ภาค ก (e-Exam)",
      is_pro: current?.is_pro ?? false,
      credits: safeCredits,
      daily_quota_date: today,
      daily_quota_left: safeQuotaLeft,
      stats_json: safeStatsJson,
      wrong_bank_json:
        body.wrong_bank_json && typeof body.wrong_bank_json === "object"
          ? body.wrong_bank_json
          : {},
      bookmarks_json: Array.isArray(body.bookmarks_json)
        ? body.bookmarks_json.slice(0, 500)
        : [],
      subject_stats_json:
        body.subject_stats_json && typeof body.subject_stats_json === "object"
          ? body.subject_stats_json
          : {},
      updated_at: new Date().toISOString(),
    };

    const dbWriter = getGorPorProAdminWriter(supabase);
    const { data: saved, error: upsertError } = await dbWriter
      .from("gorporpro_profiles")
      .upsert(payload, { onConflict: "user_id" })
      .select("*")
      .single<GorPorProProfileRow>();

    if (upsertError) {
      console.error("GorPorPro POST sync error:", upsertError.message);
      return NextResponse.json(
        { error: "Sync failed", detail: upsertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, profile: saved });
  } catch (err) {
    console.error("GorPorPro POST sync unexpected error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
