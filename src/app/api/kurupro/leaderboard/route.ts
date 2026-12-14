import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getKuruProServiceClient } from "@/utils/kurupro/adminClient";
import { getDivisionByRp } from "@/data/kurupro/tracks";
import {
  NO_STORE_HEADERS,
  computeEffectiveStudyStreak,
  isProActive,
} from "@/utils/kurupro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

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

function toSafeInt(value: unknown): number {
  return Math.max(0, Math.floor(Number(value) || 0));
}

function toOpaquePublicKey(userId: string): string {
  return crypto.createHash("sha256").update(`kurupro-lb:${userId}`).digest("hex").slice(0, 12);
}

const TRACK_AVATAR: Record<string, string> = {
  "นักศึกษาครุศาสตร์ / ศึกษาศาสตร์ (ปี 4–5)": "🩺",
  "บัญชี / บริหารธุรกิจ / เศรษฐศาสตร์": "📊",
  "นิเทศศาสตร์ / อักษรศาสตร์ / มนุษยศาสตร์": "🎙️",
  "วิศวกรรมศาสตร์ / วิทยาการคอมพิวเตอร์": "⚙️",
  "นิติศาสตร์ / รัฐศาสตร์ / สังคมศาสตร์": "⚖️",
  "ครุศาสตร์ / ศึกษาศาสตร์ / พยาบาลศาสตร์": "🎓",
};

export async function GET() {
  try {
    // Identify current user (optional, solely to flag isCurrentPlayer on client)
    const userClient = await createClient();
    const {
      data: { user },
    } = await userClient.auth.getUser().catch(() => ({ data: { user: null } }));

    // Service Role read across users with STRICT PDPA-safe public projection (0 PII)
    const queryClient = getKuruProServiceClient() || userClient;

    const { data, error } = await queryClient
      .from("kurupro_profiles")
      .select("user_id, display_name, major, area, is_pro, stats_json")
      .limit(300);

    if (error || !Array.isArray(data)) {
      console.error("[KuruPro Leaderboard] Query error:", error?.message);
      return NextResponse.json(
        { status: "ok", source: "supabase", total: 0, data: [] },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    const allEntries = (data as RawProfileRow[])
      .map((row) => {
        const answered = toSafeInt(row.stats_json?.answered);
        const correct = Math.min(answered, toSafeInt(row.stats_json?.correct));
        const streak = computeEffectiveStudyStreak(row.stats_json).streak;
        const scoreRate =
          answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;

        const b = row.stats_json?.battle;
        const battleRp = toSafeInt(b?.rp);
        const battleWins = toSafeInt(b?.wins);
        const battleLosses = toSafeInt(b?.losses);
        const battleDraws = toSafeInt(b?.draws);
        const battleMatches = battleWins + battleLosses + battleDraws;
        const battleWinStreak = toSafeInt(b?.winStreak);
        const battleBestStreak = toSafeInt(b?.bestStreak);
        const divInfo = getDivisionByRp(battleRp);

        const major = (row.major || "บัญชี / บริหารธุรกิจ / เศรษฐศาสตร์").trim();
        const area = (row.area || "รอบสอบปี 2570 (มุ่งคว้า B-License)").trim();
        const displayName = (row.display_name || "น้องเตรียมสอบ TCAS").trim().slice(0, 60);

        // PDPA-SAFE: NEVER expose user_id, email, credits, or raw is_pro
        return {
          publicId: toOpaquePublicKey(row.user_id),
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
          battleBestStreak,
          battleDiv: divInfo.div,
          battleTitle: divInfo.title,
          isVIP: isProActive(row),
          isCurrentPlayer: Boolean(user && row.user_id === user.id),
          avatar: TRACK_AVATAR[major] || "🍊",
          badge:
            scoreRate >= 80 && answered >= 10
              ? "ตัวเต็งคณะในฝัน TCAS ระดับทองคำ"
              : answered >= 5
              ? "กำลังไต่อันดับสนาม KuruPro"
              : "เริ่มต้นซ้อมสอบ วิชาครู 5 มาตรฐาน",
        };
      })
      .filter(
        (entry) =>
          entry.totalAnswered > 0 || entry.battleMatches > 0 || entry.battleRp > 0
      );

    // Dual-Tab: Top 100 Accuracy + Top 100 Battle RP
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

    const accuracyRank = new Map(accuracyTop.map((e, i) => [e.publicId, i + 1]));
    const battleRank = new Map(battleTop.map((e, i) => [e.publicId, i + 1]));
    const merged = new Map<string, (typeof allEntries)[number]>();
    [...accuracyTop, ...battleTop].forEach((e) => merged.set(e.publicId, e));

    const entries = Array.from(merged.values()).map((entry) => ({
      ...entry,
      rank: accuracyRank.get(entry.publicId) ?? null,
      battleRank: battleRank.get(entry.publicId) ?? null,
    }));

    return NextResponse.json(
      {
        status: "ok",
        source: "supabase",
        total: entries.length,
        data: entries,
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[KuruPro Leaderboard] Unexpected error:", err);
    return NextResponse.json(
      { status: "ok", source: "supabase", total: 0, data: [] },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  }
}
