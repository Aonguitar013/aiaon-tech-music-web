import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import {
  FREE_DAILY_SINGLE_LIMIT,
  GUEST_DAILY_SINGLE_LIMIT,
  GUEST_LIVE_ROOM_MAX_MATCHES,
  NO_STORE_HEADERS,
  computeEffectiveStudyStreak,
  extractServerAnsweredToday,
  getProCardTier,
  getProDaysLeft,
  getProExpiresAt,
  getThaiDateKey,
  isProActive,
  readGuestQuotaCookie,
} from "@/utils/tgatpro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

interface TGATProProfileRow {
  user_id: string;
  display_name: string;
  major: string;
  area: string;
  is_pro: boolean;
  credits: number;
  daily_quota_date: string | null;
  daily_quota_left: number;
  stats_json: Record<string, unknown>;
  wrong_bank_json: Record<string, number>;
  bookmarks_json: Array<string | number>;
  subject_stats_json: Record<string, { ok: number; n: number }>;
  updated_at: string;
}

const PROTECTED_STATS_KEYS = [
  "proExpiresAt",
  "lastProPlan",
  "lastProPaidAt",
  "aiQuota",
  "tutorSheetQuota",
  "trialMockUsed",
  "trialMockUsedAt",
  "battle",
  "streak",
  "lastStreakDate",
  "streakMilestones",
  "boss_badges",
  "unlocked_tracks",
  "unlocked_ebook",
  "ebookPlan",
  "ebookPaidAt",
  "unlocked_shortnote",
  "unlocked_shortnotes",
] as const;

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
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    const displayNameFallback =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email?.split("@")[0] ||
      "น้องเตรียมสอบ TCAS";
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
      name: displayNameFallback,
      avatarUrl,
      provider: authProvider,
    };

    const { data: existing, error: fetchError } = await supabase
      .from("tgatpro_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle<TGATProProfileRow>();

    if (fetchError) {
      console.error("[TGATPro GET sync] error:", fetchError.message);
      return NextResponse.json(
        {
          authenticated: true,
          syncReady: false,
          user: userPayload,
          profile: null,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    const today = getThaiDateKey();

    if (existing) {
      const activePro = isProActive(existing);
      const proExpiresAt = getProExpiresAt(existing.stats_json);
      const proDaysLeft = getProDaysLeft(existing);
      const proCardTier = getProCardTier(existing);
      const statsObj =
        existing.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : {};
      const rawAi =
        statsObj.aiQuota && typeof statsObj.aiQuota === "object"
          ? (statsObj.aiQuota as Record<string, unknown>)
          : {};
      const aiUsed =
        rawAi.date === today ? Math.max(0, Math.floor(Number(rawAi.count) || 0)) : 0;
      const aiLimit = activePro ? 30 : 3;
      const streakInfo = computeEffectiveStudyStreak(existing.stats_json, today);
      const answeredToday = extractServerAnsweredToday(existing.stats_json, today);
      const computedQuotaLeft = activePro
        ? FREE_DAILY_SINGLE_LIMIT
        : Math.max(0, FREE_DAILY_SINGLE_LIMIT - answeredToday.length);

      return NextResponse.json(
        {
          authenticated: true,
          syncReady: true,
          user: userPayload,
          profile: {
            ...existing,
            is_pro: activePro,
            daily_quota_date: today,
            daily_quota_left: computedQuotaLeft,
            pro_expires_at: proExpiresAt,
            pro_days_left: proDaysLeft,
            pro_card_tier: proCardTier,
            trial_mock_used: Boolean(statsObj.trialMockUsed),
            ai_quota: {
              used: aiUsed,
              limit: aiLimit,
              remaining: Math.max(0, aiLimit - aiUsed),
            },
            streak_info: streakInfo,
          },
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // Create initial profile row on first TGATPro visit after login (via service_role writer)
    const dbWriter = getTGATProAdminWriter(supabase);
    const { data: created, error: insertError } = await dbWriter
      .from("tgatpro_profiles")
      .insert({
        user_id: user.id,
        display_name: displayNameFallback.slice(0, 80),
        daily_quota_date: today,
        daily_quota_left: FREE_DAILY_SINGLE_LIMIT,
      })
      .select("*")
      .single<TGATProProfileRow>();

    if (insertError) {
      console.error("[TGATPro GET sync] insert error:", insertError.message);
      return NextResponse.json(
        {
          authenticated: true,
          syncReady: false,
          user: userPayload,
          profile: null,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        syncReady: true,
        user: userPayload,
        profile: {
          ...created,
          is_pro: false,
          pro_expires_at: null,
          pro_days_left: null,
          pro_card_tier: null,
          trial_mock_used: false,
          ai_quota: { used: 0, limit: 3, remaining: 3 },
          streak_info: computeEffectiveStudyStreak(created.stats_json, today),
        },
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[TGATPro GET sync] unexpected error:", err);
    return NextResponse.json(
      { authenticated: false },
      { status: 200, headers: RESPONSE_HEADERS }
    );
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
      return NextResponse.json(
        { error: "Unauthenticated" },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const dbWriter = getTGATProAdminWriter(supabase);

    // Read existing row to lock ALL server-owned privileges & protected stats_json keys
    const { data: current } = await dbWriter
      .from("tgatpro_profiles")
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
    const serverAnsweredToday = extractServerAnsweredToday(current?.stats_json, today);
    const existingStats =
      current?.stats_json && typeof current.stats_json === "object"
        ? (current.stats_json as Record<string, unknown>)
        : {};
    const incomingStats =
      body.stats_json && typeof body.stats_json === "object"
        ? (body.stats_json as Record<string, unknown>)
        : { answered: 0, correct: 0 };

    const safeStatsJson: Record<string, unknown> = {
      answered: Math.max(0, Math.floor(Number(incomingStats.answered) || 0)),
      correct: Math.max(0, Math.floor(Number(incomingStats.correct) || 0)),
      answered_today: { date: today, ids: serverAnsweredToday },
    };

    for (const protectedKey of PROTECTED_STATS_KEYS) {
      if (existingStats[protectedKey] !== undefined) {
        safeStatsJson[protectedKey] = existingStats[protectedKey];
      }
    }

    const serverQuotaLeft =
      current && current.daily_quota_date === today
        ? Math.max(0, Math.min(FREE_DAILY_SINGLE_LIMIT, Math.floor(current.daily_quota_left)))
        : FREE_DAILY_SINGLE_LIMIT;
    const requestedQuotaLeft =
      typeof body.daily_quota_left === "number"
        ? Math.max(0, Math.min(FREE_DAILY_SINGLE_LIMIT, Math.floor(body.daily_quota_left)))
        : serverQuotaLeft;
    const safeQuotaLeft = Math.min(serverQuotaLeft, requestedQuotaLeft);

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
          : "น้องเตรียมสอบ TCAS",
      major:
        typeof body.major === "string" && body.major.trim()
          ? body.major.trim().slice(0, 80)
          : "บัญชี / บริหารธุรกิจ / เศรษฐศาสตร์",
      area:
        typeof body.area === "string" && body.area.trim()
          ? body.area.trim().slice(0, 80)
          : "DEK69 (ม.6 / ซิ่ว)",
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

    const { data: saved, error: upsertError } = await dbWriter
      .from("tgatpro_profiles")
      .upsert(payload, { onConflict: "user_id" })
      .select("*")
      .single<TGATProProfileRow>();

    if (upsertError) {
      console.error("[TGATPro POST sync] error:", upsertError.message);
      return NextResponse.json(
        { error: "Sync failed", detail: upsertError.message },
        { status: 500, headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, profile: saved },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[TGATPro POST sync] unexpected error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
