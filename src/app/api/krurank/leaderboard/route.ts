import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import {
  computeEffectiveStudyStreak,
  isProActive,
} from "@/utils/krurank/quotaCookie";

interface RawBattleStats {
  rp?: number;
  wins?: number;
  losses?: number;
  draws?: number;
  winStreak?: number;
  bestStreak?: number;
}

interface RawProfileRow {
  user_id: string;
  display_name: string | null;
  major: string | null;
  area: string | null;
  is_pro: boolean | null;
  stats_json: {
    answered?: number;
    correct?: number;
    streak?: number;
    lastStreakDate?: string;
    proExpiresAt?: string;
    battle?: RawBattleStats;
  } | null;
}

/** KruRank Engine V2 Division ladder (ตรงกับ /api/krurank/battle: Div 5 → Div 1) */
function getBattleDivNumber(rp: number): number {
  if (rp >= 700) return 1;
  if (rp >= 450) return 2;
  if (rp >= 250) return 3;
  if (rp >= 100) return 4;
  return 5;
}

function toSafeInt(value: unknown): number {
  return Math.max(0, Math.floor(Number(value) || 0));
}

/** อวตารประจำ 14 วิชาเอก (ครบทุกเอกตาม dropdown สนามสอบครูผู้ช่วย) */
const MAJOR_AVATAR: Record<string, string> = {
  เอกดนตรีสากล: "🎵",
  เอกปฐมวัย: "🧸",
  เอกภาษาไทย: "📖",
  เอกคณิตศาสตร์: "📐",
  เอกคอมพิวเตอร์: "💻",
  เอกภาษาอังกฤษ: "🇬🇧",
  เอกสังคมศึกษา: "🏛️",
  เอกวิทยาศาสตร์: "🔬",
  เอกวิทยาศาสตร์ทั่วไป: "🔬",
  เอกพลศึกษา: "🏃",
  เอกประถมศึกษา: "🧑‍🏫",
  เอกศิลปศึกษา: "🎨",
  เอกดนตรีไทย: "🪕",
  เอกนาฏศิลป์: "💃",
  เอกภาษาจีน: "🀄",
};

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Identify current user (optional, to flag isCurrentPlayer on the client)
    const userClient = await createClient();
    const {
      data: { user },
    } = await userClient.auth.getUser().catch(() => ({ data: { user: null } }));

    // Use Service Role on server to read public leaderboard fields across users (PDPA-safe: no email/credits)
    const queryClient =
      supabaseUrl && serviceRoleKey
        ? createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          })
        : userClient;

    const { data, error } = await queryClient
      .from("krurank_profiles")
      .select("user_id, display_name, major, area, is_pro, stats_json")
      .limit(300);

    if (error || !Array.isArray(data)) {
      console.error("[KruRank Leaderboard] Query error:", error?.message);
      return NextResponse.json(
        { status: "ok", source: "supabase", total: 0, data: [] },
        { status: 200 }
      );
    }

    const allEntries = (data as RawProfileRow[])
      .map((row) => {
        const answered = toSafeInt(row.stats_json?.answered);
        const correct = Math.min(answered, toSafeInt(row.stats_json?.correct));
        // Server-authoritative Study Streak (Asia/Bangkok) — ขาดซ้อมเกิน 1 วัน = 0 อัตโนมัติ
        const streak = computeEffectiveStudyStreak(row.stats_json).streak;
        const scoreRate =
          answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;

        // 1v1 Ranked Battle stats (Zero-Migration: stats_json.battle)
        const b = row.stats_json?.battle;
        const battleRp = toSafeInt(b?.rp);
        const battleWins = toSafeInt(b?.wins);
        const battleLosses = toSafeInt(b?.losses);
        const battleDraws = toSafeInt(b?.draws);
        const battleMatches = battleWins + battleLosses + battleDraws;
        const battleWinStreak = toSafeInt(b?.winStreak);
        const battleDiv = getBattleDivNumber(battleRp);

        const major = (row.major || "เอกดนตรีสากล").trim();
        const area = (row.area || "สพม.สงขลา สตูล").trim();
        const displayName = (row.display_name || "คุณครู").trim().slice(0, 60);

        return {
          id: row.user_id,
          name: displayName,
          major,
          area,
          scoreRate,
          totalCorrect: correct,
          totalAnswered: answered,
          streak,
          battleRp,
          battleWins,
          battleLosses,
          battleDraws,
          battleMatches,
          battleWinStreak,
          battleDiv,
          isVIP: isProActive(row),
          isCurrentPlayer: Boolean(user && row.user_id === user.id),
          avatar: MAJOR_AVATAR[major] || "👩‍🏫",
          badge:
            scoreRate >= 90 && answered >= 10
              ? "ว่าที่ครูผู้ช่วยระดับทองคำ"
              : answered >= 5
                ? "กำลังไต่อันดับครูผู้ช่วย"
                : "เริ่มต้นซ้อมสอบ",
        };
      })
      .filter(
        (entry) =>
          entry.totalAnswered > 0 || entry.battleMatches > 0 || entry.battleRp > 0
      );

    // Dual-Tab: รวม Top 100 ความแม่นยำ + Top 100 Battle RP (ไม่ตกหล่นนักดวลที่ยังซ้อมน้อย)
    const accuracyTop = [...allEntries]
      .filter((e) => e.totalAnswered > 0)
      .sort(
        (a, b) =>
          b.scoreRate - a.scoreRate ||
          b.totalCorrect - a.totalCorrect ||
          b.battleRp - a.battleRp
      )
      .slice(0, 100);
    const battleTop = [...allEntries]
      .filter((e) => e.battleMatches > 0 || e.battleRp > 0)
      .sort(
        (a, b) =>
          b.battleRp - a.battleRp ||
          b.battleWins - a.battleWins ||
          b.battleWinStreak - a.battleWinStreak ||
          b.scoreRate - a.scoreRate
      )
      .slice(0, 100);

    const accuracyRank = new Map(accuracyTop.map((e, i) => [e.id, i + 1]));
    const battleRank = new Map(battleTop.map((e, i) => [e.id, i + 1]));
    const merged = new Map<string, (typeof allEntries)[number]>();
    [...accuracyTop, ...battleTop].forEach((e) => merged.set(e.id, e));

    const entries = Array.from(merged.values()).map((entry) => ({
      ...entry,
      rank: accuracyRank.get(entry.id) ?? null,
      battleRank: battleRank.get(entry.id) ?? null,
    }));

    return NextResponse.json(
      {
        status: "ok",
        source: "supabase",
        total: entries.length,
        data: entries,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    console.error("[KruRank Leaderboard] Unexpected error:", err);
    return NextResponse.json(
      { status: "ok", source: "supabase", total: 0, data: [] },
      { status: 200 }
    );
  }
}
