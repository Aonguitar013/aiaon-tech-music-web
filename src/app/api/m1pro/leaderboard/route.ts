import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import {
  computeEffectiveStudyStreak,
  isProActive,
} from "@/utils/m1pro/quotaCookie";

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
    battle?: RawBattleStats;
  } | null;
}

function getBattleDivNumber(rp: number): number {
  if (rp >= 700) return 1;
  if (rp >= 450) return 2;
  if (rp >= 250) return 3;
  if (rp >= 100) return 4;
  return 5;
}

const TRACK_AVATAR: Record<string, string> = {
  "ห้องเรียนพิเศษ Gifted (วิทย์-คณิต)": "🧪",
  "ห้องเรียนพิเศษ EP (English Program)": "🌍",
  "ห้องเรียนปกติ (5 วิชาหลัก)": "📘",
};

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const userClient = await createClient();
    const {
      data: { user },
    } = await userClient.auth.getUser().catch(() => ({ data: { user: null } }));

    const queryClient =
      supabaseUrl && serviceRoleKey
        ? createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          })
        : userClient;

    const { data, error } = await queryClient
      .from("m1pro_profiles")
      .select("user_id, display_name, major, area, is_pro, stats_json")
      .limit(200);

    if (error || !Array.isArray(data)) {
      console.error("[M1Pro Leaderboard] Query error:", error?.message);
      return NextResponse.json(
        { status: "ok", source: "supabase", total: 0, data: [] },
        { status: 200 }
      );
    }

    const entries = (data as RawProfileRow[])
      .map((row) => {
        const answered = Math.max(0, Number(row.stats_json?.answered) || 0);
        const correct = Math.max(
          0,
          Math.min(answered, Number(row.stats_json?.correct) || 0)
        );
        const streak = computeEffectiveStudyStreak(row.stats_json).streak;
        const b = row.stats_json?.battle;
        const battleRp = Math.max(0, Math.floor(Number(b?.rp) || 0));
        const battleWins = Math.max(0, Math.floor(Number(b?.wins) || 0));
        const battleLosses = Math.max(0, Math.floor(Number(b?.losses) || 0));
        const battleDraws = Math.max(0, Math.floor(Number(b?.draws) || 0));
        const battleMatches = battleWins + battleLosses + battleDraws;
        const battleWinStreak = Math.max(0, Math.floor(Number(b?.winStreak) || 0));
        const battleDiv = getBattleDivNumber(battleRp);
        const scoreRate =
          answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;
        const major = (row.major || "ห้องเรียนพิเศษ Gifted (วิทย์-คณิต)").trim();
        const area = (row.area || "เตรียมสอบเข้า ม.1 โรงเรียนดัง").trim();
        const displayName = (row.display_name || "นักเรียนเตรียมสอบ ม.1").trim().slice(0, 60);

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
          avatar: TRACK_AVATAR[major] || "🎓",
          badge:
            scoreRate >= 85 && answered >= 10
              ? "ตัวเต็งสอบติด ม.1 ห้องพิเศษ"
              : answered >= 5
                ? "กำลังไต่อันดับสนามสอบ ม.1"
                : "เริ่มต้นซ้อมสอบเข้า ม.1",
        };
      })
      .filter((entry) => entry.totalAnswered > 0 || entry.battleMatches > 0 || entry.battleRp > 0)
      .sort(
        (a, b) =>
          b.scoreRate - a.scoreRate ||
          b.totalCorrect - a.totalCorrect ||
          b.battleRp - a.battleRp
      )
      .slice(0, 100)
      .map((entry, idx) => ({
        ...entry,
        rank: idx + 1,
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
    console.error("[M1Pro Leaderboard] Unexpected error:", err);
    return NextResponse.json(
      { status: "ok", source: "supabase", total: 0, data: [] },
      { status: 200 }
    );
  }
}
