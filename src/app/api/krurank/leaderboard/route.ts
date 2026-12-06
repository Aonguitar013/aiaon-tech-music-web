import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

interface RawProfileRow {
  user_id: string;
  display_name: string | null;
  major: string | null;
  area: string | null;
  is_pro: boolean | null;
  stats_json: { answered?: number; correct?: number; streak?: number } | null;
}

const MAJOR_AVATAR: Record<string, string> = {
  เอกดนตรีสากล: "🎵",
  เอกปฐมวัย: "🧸",
  เอกภาษาไทย: "📖",
  เอกคณิตศาสตร์: "📐",
  เอกภาษาอังกฤษ: "🇬🇧",
  เอกคอมพิวเตอร์: "💻",
  เอกวิทยาศาสตร์: "🔬",
  เอกสังคมศึกษา: "🏛️",
  เอกพลศึกษา: "🏃",
  เอกศิลปศึกษา: "🎨",
  เอกประถมศึกษา: "🧑‍🏫",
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
      .limit(200);

    if (error || !Array.isArray(data)) {
      console.error("[KruRank Leaderboard] Query error:", error?.message);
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
        const streak = Math.max(1, Number(row.stats_json?.streak) || 1);
        const scoreRate =
          answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;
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
          isVIP: Boolean(row.is_pro),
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
      .filter((entry) => entry.totalAnswered > 0)
      .sort(
        (a, b) =>
          b.scoreRate - a.scoreRate ||
          b.totalCorrect - a.totalCorrect ||
          b.totalAnswered - a.totalAnswered
      )
      .slice(0, 50)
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
    console.error("[KruRank Leaderboard] Unexpected error:", err);
    return NextResponse.json(
      { status: "ok", source: "supabase", total: 0, data: [] },
      { status: 200 }
    );
  }
}
