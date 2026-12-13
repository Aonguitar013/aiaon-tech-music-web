import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { isProActive } from "@/utils/m1pro/quotaCookie";
import {
  buildRateLimitHeaders,
  checkArenaQuestionsRateLimit,
  createRateLimitResponse,
} from "@/utils/arenaRateLimit";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getQuestionById,
  isCoreQuestion,
  stripAnswer,
  type M1Question,
} from "@/data/m1pro/questions";

const PRO_ONLY_MOCK_CATEGORIES = new Set([
  "mock_full",
  "mock_core",
  "mock_gifted",
  "mock_math",
  "mock_science",
  "mock_english",
  "mock_thai",
  "mock_social",
]);

export const runtime = "nodejs";

function shuffleCopy<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET(req: NextRequest) {
  try {
    const rl = checkArenaQuestionsRateLimit(req, "m1pro");
    if (!rl.allowed) {
      return createRateLimitResponse(rl, "questions");
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "all_subjects").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts, majorsCatalog: [] },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "X-Content-Type-Options": "nosniff",
            ...buildRateLimitHeaders(rl),
          },
        }
      );
    }

    // Server-side Entitlement Gate for Mock Exam categories
    if (category === "mock_mini" || PRO_ONLY_MOCK_CATEGORIES.has(category)) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

      if (!user) {
        return NextResponse.json(
          {
            ok: false,
            code: "AUTH_REQUIRED",
            error: "กรุณาเข้าสู่ระบบฟรี (LINE / Google) เพื่อเข้าห้องสอบจำลองครับ",
          },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      const { data: profile } = await supabase
        .from("m1pro_profiles")
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();
      const proActive = isProActive(profile);

      if (PRO_ONLY_MOCK_CATEGORIES.has(category) && !proActive) {
        return NextResponse.json(
          {
            ok: false,
            code: "PRO_REQUIRED",
            error: "ห้องสอบจำลองชุดเต็มสงวนสิทธิ์สำหรับสมาชิก M1Pro PRO ครับ",
          },
          { status: 403, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (category === "mock_mini" && !proActive) {
        const statsObj =
          profile?.stats_json && typeof profile.stats_json === "object"
            ? (profile.stats_json as Record<string, unknown>)
            : {};
        if (Boolean(statsObj.trialMockUsed)) {
          return NextResponse.json(
            {
              ok: false,
              code: "TRIAL_MOCK_USED",
              error: "คุณใช้สิทธิ์ทดลองสอบจำลองฟรี 1 ชุดครบแล้ว อัปเกรด M1Pro PRO เพื่อสอบจำลองไม่อั้นครับ",
            },
            { status: 403, headers: { "Cache-Control": "no-store" } }
          );
        }
      }
    }

    let pool: M1Question[] = [];

    if (idsParam) {
      const uniqueIds = Array.from(
        new Set(
          idsParam
            .split(",")
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => Number.isFinite(n) && n > 0)
        )
      ).slice(0, 500);

      for (const id of uniqueIds) {
        const q = getQuestionById(id);
        if (q && isCoreQuestion(q)) {
          pool.push(q);
        }
      }
    } else {
      const mathPool = CORE_QUESTIONS.filter((q) => q.category === "คณิตศาสตร์");
      const sciPool = CORE_QUESTIONS.filter((q) => q.category === "วิทยาศาสตร์");
      const engPool = CORE_QUESTIONS.filter((q) => q.category === "ภาษาอังกฤษ");
      const thaiPool = CORE_QUESTIONS.filter((q) => q.category === "ภาษาไทย");
      const socPool = CORE_QUESTIONS.filter((q) => q.category === "สังคมศึกษา");

      switch (category) {
        case "core_all":
        case "all_subjects":
          pool = [...CORE_QUESTIONS];
          break;
        case "math":
          pool = [...mathPool];
          break;
        case "science":
          pool = [...sciPool];
          break;
        case "english":
          pool = [...engPool];
          break;
        case "thai":
          pool = [...thaiPool];
          break;
        case "social":
          pool = [...socPool];
          break;
        case "traps_core":
          pool = CORE_QUESTIONS.filter((q) => q.isTrap);
          break;
        case "boss_raid":
          pool = shuffleCopy(CORE_QUESTIONS.filter((q) => q.is_boss)).slice(0, 10);
          break;
        case "mock_mini":
          // Free Mini Mock: 5 balanced random questions (1 per subject across all 5 M.1 subjects)
          pool = shuffleCopy([
            ...shuffleCopy(mathPool).slice(0, 1),
            ...shuffleCopy(sciPool).slice(0, 1),
            ...shuffleCopy(engPool).slice(0, 1),
            ...shuffleCopy(thaiPool).slice(0, 1),
            ...shuffleCopy(socPool).slice(0, 1),
          ]);
          break;
        case "mock_full":
        case "mock_core":
          // Standard M.1 Entrance Mock: 100 questions (20 per subject x 5 subjects)
          pool = shuffleCopy([
            ...shuffleCopy(mathPool).slice(0, 20),
            ...shuffleCopy(sciPool).slice(0, 20),
            ...shuffleCopy(engPool).slice(0, 20),
            ...shuffleCopy(thaiPool).slice(0, 20),
            ...shuffleCopy(socPool).slice(0, 20),
          ]);
          break;
        case "mock_gifted":
          // Gifted Math-Sci Mock: 60 questions (30 Math + 30 Science)
          pool = shuffleCopy([
            ...shuffleCopy(mathPool).slice(0, 30),
            ...shuffleCopy(sciPool).slice(0, 30),
          ]);
          break;
        case "mock_math":
          pool = shuffleCopy(mathPool).slice(0, 30);
          break;
        case "mock_science":
          pool = shuffleCopy(sciPool).slice(0, 30);
          break;
        case "mock_english":
          pool = shuffleCopy(engPool).slice(0, 30);
          break;
        case "mock_thai":
          pool = shuffleCopy(thaiPool).slice(0, 30);
          break;
        case "mock_social":
          pool = shuffleCopy(socPool).slice(0, 30);
          break;
        default:
          pool = [...CORE_QUESTIONS];
          break;
      }
    }

    const questions = pool.map(stripAnswer);

    return NextResponse.json(
      {
        ok: true,
        category,
        total: questions.length,
        counts,
        majorsCatalog: [],
        majorMeta: null,
        questions,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
          ...buildRateLimitHeaders(rl),
        },
      }
    );
  } catch (err) {
    console.error("[M1Pro Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบเข้า ม.1 ได้ในขณะนี้" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
