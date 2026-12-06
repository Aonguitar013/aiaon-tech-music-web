import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

export const runtime = "nodejs";

export const MAJOR_DEMAND_OPTIONS = [
  { key: "ปฐมวัย", label: "🧸 วิชาเอกปฐมวัย" },
  { key: "ภาษาไทย", label: "📖 วิชาเอกภาษาไทย" },
  { key: "คณิตศาสตร์", label: "📐 วิชาเอกคณิตศาสตร์" },
  { key: "ภาษาอังกฤษ", label: "🇬🇧 วิชาเอกภาษาอังกฤษ" },
  { key: "คอมพิวเตอร์", label: "💻 วิชาเอกคอมพิวเตอร์" },
  { key: "วิทยาศาสตร์", label: "🔬 วิชาเอกวิทยาศาสตร์" },
  { key: "สังคมศึกษา", label: "🏛️ วิชาเอกสังคมศึกษา" },
  { key: "ดนตรีสากล", label: "🎵 วิชาเอกดนตรีสากล" },
  { key: "พลศึกษา", label: "🏃 วิชาเอกพลศึกษา" },
  { key: "ศิลปศึกษา", label: "🎨 วิชาเอกศิลปศึกษา" },
  { key: "ประถมศึกษา", label: "🧑‍🏫 วิชาเอกประถมศึกษา" },
  { key: "อื่นๆ", label: "✨ วิชาเอกอื่นๆ" },
] as const;

const ALLOWED_KEYS = new Set<string>(MAJOR_DEMAND_OPTIONS.map((m) => m.key));

// In-memory fallback counter (used gracefully if Supabase table is not yet created)
const memoryVotes = new Map<string, number>();

async function getDbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceRole) {
    return createSupabaseAdmin(url, serviceRole, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return await createClient();
}

async function getAggregatedCounts(): Promise<{
  counts: Record<string, number>;
  totalVotes: number;
  source: "supabase" | "memory";
}> {
  const counts: Record<string, number> = {};
  for (const m of MAJOR_DEMAND_OPTIONS) counts[m.key] = 0;

  const db = await getDbClient();
  if (db) {
    const { data, error } = await db
      .from("krurank_major_votes")
      .select("major_key")
      .limit(5000);

    if (!error && Array.isArray(data)) {
      for (const row of data) {
        const key = String((row as { major_key?: string }).major_key || "");
        if (ALLOWED_KEYS.has(key)) {
          counts[key] = (counts[key] || 0) + 1;
        }
      }
      const totalVotes = Object.values(counts).reduce((a, b) => a + b, 0);
      return { counts, totalVotes, source: "supabase" };
    }
  }

  for (const [k, v] of memoryVotes.entries()) {
    if (ALLOWED_KEYS.has(k)) counts[k] = v;
  }
  const totalVotes = Object.values(counts).reduce((a, b) => a + b, 0);
  return { counts, totalVotes, source: "memory" };
}

export async function GET() {
  try {
    const stats = await getAggregatedCounts();
    return NextResponse.json(
      {
        ok: true,
        options: MAJOR_DEMAND_OPTIONS,
        counts: stats.counts,
        totalVotes: stats.totalVotes,
        source: stats.source,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[KruRank Major Demand GET] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดผลโหวตวิชาเอกได้" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      majorKey?: string;
      customMajor?: string;
      voterId?: string;
    } | null;

    const majorKey = String(body?.majorKey || "").trim();
    if (!ALLOWED_KEYS.has(majorKey)) {
      return NextResponse.json(
        { ok: false, error: "กรุณาเลือกวิชาเอกที่ต้องการโหวตครับ" },
        { status: 400 }
      );
    }

    const customNote =
      typeof body?.customMajor === "string"
        ? body.customMajor.trim().slice(0, 60)
        : null;

    let voterKey = String(body?.voterId || "").trim().slice(0, 80);
    let userId: string | null = null;

    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        userId = user.id;
        voterKey = `auth:${user.id}`;
      }
    } catch {
      // Guest vote is allowed
    }

    if (!voterKey) {
      const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
      voterKey = `guest:${fwd || "anon"}`;
    }

    let persisted = false;
    const db = await getDbClient();
    if (db) {
      const { error } = await db.from("krurank_major_votes").upsert(
        {
          voter_key: voterKey,
          user_id: userId,
          major_key: majorKey,
          custom_note: customNote,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "voter_key" }
      );
      if (!error) {
        persisted = true;
      } else {
        console.warn("[KruRank Major Demand] Supabase fallback:", error.message);
      }
    }

    if (!persisted) {
      memoryVotes.set(majorKey, (memoryVotes.get(majorKey) || 0) + 1);
    }

    const stats = await getAggregatedCounts();
    return NextResponse.json(
      {
        ok: true,
        votedMajor: majorKey,
        counts: stats.counts,
        totalVotes: stats.totalVotes,
        source: persisted ? "supabase" : "memory",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[KruRank Major Demand POST] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถบันทึกผลโหวตได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
