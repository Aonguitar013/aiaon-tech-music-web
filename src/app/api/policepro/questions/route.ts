import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getQuestionById,
  isCoreQuestion,
  stripAnswer,
  type PoliceQuestion,
} from "@/data/policepro/questions";
import { POLICEPRO_MOCK_MODES } from "@/data/policepro/tracks";
import { isProActive, NO_STORE_HEADERS } from "@/utils/policepro/quotaCookie";
import {
  buildRateLimitHeaders,
  checkArenaQuestionsRateLimit,
  createRateLimitResponse,
} from "@/utils/arenaRateLimit";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

function shuffleCopy<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDistributedMockPool(
  distribution: Readonly<Record<string, number>>
): PoliceQuestion[] {
  const picked: PoliceQuestion[] = [];
  for (const [catName, count] of Object.entries(distribution)) {
    const bucket = CORE_QUESTIONS.filter((q) => q.category === catName);
    picked.push(...shuffleCopy(bucket).slice(0, count));
  }
  return shuffleCopy(picked);
}

export async function GET(req: NextRequest) {
  try {
    const rl = checkArenaQuestionsRateLimit(req, "policepro");
    if (!rl.allowed) {
      return createRateLimitResponse(rl, "questions", RESPONSE_HEADERS);
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "all_subjects").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts },
        { status: 200, headers: { ...RESPONSE_HEADERS, ...buildRateLimitHeaders(rl) } }
      );
    }

    // PRO Entitlement Gate for Full Mock (150 Qs / 180 min) & Single-Subject Mocks
    if (
      category === "mock_full" ||
      category === "mock_core" ||
      category === "mock_ability" ||
      category === "mock_thai" ||
      category === "mock_english" ||
      category === "mock_it" ||
      category === "mock_social" ||
      category === "mock_law"
    ) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

      if (!user) {
        return NextResponse.json(
          {
            ok: false,
            code: "PRO_REQUIRED",
            error:
              "ห้องสอบจำลอง Full Mock 150 ข้อ (OMR 2B) สำหรับสมาชิก PolicePro PRO เท่านั้น — สมัครสมาชิกเพื่อทดลอง Mini Mock ฟรีได้ก่อนครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      const { data: profile } = await supabase
        .from("policepro_profiles")
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();

      if (!isProActive(profile)) {
        return NextResponse.json(
          {
            ok: false,
            code: "PRO_REQUIRED",
            error:
              "อัปเกรด PolicePro PRO เพื่อปลดล็อกห้องสอบจำลอง Full Mock 150 ข้อ / 180 นาที เสมือนสนามสอบนายสิบตำรวจ (นสต.) จริงครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }
    }

    let pool: PoliceQuestion[] = [];

    if (idsParam) {
      // Specific IDs lookup (Personal Wrong Bank & Bookmarks drills)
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
      const abilityPool = CORE_QUESTIONS.filter((q) => q.category === "ความสามารถทั่วไป");
      const thaiPool = CORE_QUESTIONS.filter((q) => q.category === "ภาษาไทย");
      const engPool = CORE_QUESTIONS.filter((q) => q.category === "ภาษาอังกฤษ");
      const itPool = CORE_QUESTIONS.filter((q) => q.category === "คอมพิวเตอร์และไอที");
      const socPool = CORE_QUESTIONS.filter((q) => q.category === "สังคมและจริยธรรม");
      const lawPool = CORE_QUESTIONS.filter((q) => q.category === "กฎหมายและ พ.ร.บ.ตำรวจ");

      switch (category) {
        case "core_all":
        case "all_subjects":
          pool = [...CORE_QUESTIONS];
          break;
        case "ability":
          pool = [...abilityPool];
          break;
        case "thai":
          pool = [...thaiPool];
          break;
        case "english":
          pool = [...engPool];
          break;
        case "it":
          pool = [...itPool];
          break;
        case "social":
          pool = [...socPool];
          break;
        case "law":
          pool = [...lawPool];
          break;
        case "traps_core":
          pool = CORE_QUESTIONS.filter((q) => q.isTrap);
          break;
        case "boss_core":
        case "boss_raid": {
          const bossPool = shuffleCopy(CORE_QUESTIONS.filter((q) => q.is_boss));
          if (bossPool.length >= 10) {
            pool = bossPool.slice(0, 10);
          } else {
            const bossIds = new Set(bossPool.map((q) => q.id));
            const extraTraps = shuffleCopy(
              CORE_QUESTIONS.filter((q) => q.isTrap && !bossIds.has(q.id))
            );
            pool = [...bossPool, ...extraTraps].slice(0, 10);
          }
          break;
        }
        case "mock_mini":
          pool = buildDistributedMockPool(POLICEPRO_MOCK_MODES.mini.distribution);
          break;
        case "mock_full":
        case "mock_core":
          pool = buildDistributedMockPool(POLICEPRO_MOCK_MODES.full.distribution);
          break;
        case "mock_ability":
          pool = shuffleCopy(abilityPool).slice(0, 30);
          break;
        case "mock_thai":
          pool = shuffleCopy(thaiPool).slice(0, 30);
          break;
        case "mock_english":
          pool = shuffleCopy(engPool).slice(0, 30);
          break;
        case "mock_it":
          pool = shuffleCopy(itPool).slice(0, 30);
          break;
        case "mock_social":
          pool = shuffleCopy(socPool).slice(0, 30);
          break;
        case "mock_law":
          pool = shuffleCopy(lawPool).slice(0, 30);
          break;
        default:
          pool = [...CORE_QUESTIONS];
          break;
      }
    }

    // SECURITY: Strip answerIndex, legalRef, and aiExplanation before sending to browser
    const questions = pool.map(stripAnswer);

    return NextResponse.json(
      {
        ok: true,
        category,
        total: questions.length,
        counts,
        questions,
      },
      { status: 200, headers: { ...RESPONSE_HEADERS, ...buildRateLimitHeaders(rl) } }
    );
  } catch (err) {
    console.error("[PolicePro Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบนายสิบตำรวจได้ในขณะนี้" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
