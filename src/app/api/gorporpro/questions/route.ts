import { NextRequest, NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkArenaQuestionsRateLimit,
  createRateLimitResponse,
} from "@/utils/arenaRateLimit";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getPartAGroup,
  getQuestionById,
  isCoreQuestion,
  isPartAQuestion,
  stripAnswer,
  type KruQuestion,
} from "@/data/gorporpro/questions";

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
    const rl = checkArenaQuestionsRateLimit(req, "gorporpro");
    if (!rl.allowed) {
      return createRateLimitResponse(rl, "questions");
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "partA_all").trim();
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

    let pool: KruQuestion[] = [];

    if (idsParam) {
      // Specific IDs lookup (used for Personal Wrong Bank & Bookmarks drills)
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
      const partA = CORE_QUESTIONS.filter(isPartAQuestion);
      const partALaw = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ก (กฎหมาย)"
      );
      const partAAnalytical = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ก (คิดวิเคราะห์)"
      );
      const partAThai = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ก (ภาษาไทย)"
      );
      const partAEnglish = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ก (ภาษาอังกฤษ)"
      );

      switch (category) {
        case "core_all":
        case "partA_all":
          pool = [...partA];
          break;
        case "partA_law":
          pool = [...partALaw];
          break;
        case "partA_analytical":
          pool = [...partAAnalytical];
          break;
        case "partA_thai":
          pool = [...partAThai];
          break;
        case "partA_english":
          pool = [...partAEnglish];
          break;
        case "law_admin_org":
        case "law_good_gov":
        case "law_admin_proc":
        case "law_criminal":
        case "law_tort":
        case "law_ethics":
          pool = partALaw.filter((q) => getPartAGroup(q) === category);
          break;
        case "traps_core":
          pool = CORE_QUESTIONS.filter((q) => q.isTrap);
          break;
        case "boss_raid":
          pool = shuffleCopy(CORE_QUESTIONS.filter((q) => q.isTrap)).slice(0, 15);
          break;
        case "mock_mini":
          // Free Mini Mock: 4 balanced random questions covering all 4 OCSC Part A subjects (1 each)
          pool = shuffleCopy([
            ...shuffleCopy(partAAnalytical).slice(0, 1),
            ...shuffleCopy(partAThai).slice(0, 1),
            ...shuffleCopy(partAEnglish).slice(0, 1),
            ...shuffleCopy(partALaw).slice(0, 1),
          ]);
          break;
        case "mock_partA":
        case "mock_core":
        case "mock_full":
          // Standard OCSC Part A Mock: 100 questions (25 Analytical + 25 Thai = 50, 25 English, 25 OCSC 6 Laws)
          pool = shuffleCopy([
            ...shuffleCopy(partAAnalytical).slice(0, 25),
            ...shuffleCopy(partAThai).slice(0, 25),
            ...shuffleCopy(partAEnglish).slice(0, 25),
            ...shuffleCopy(partALaw).slice(0, 25),
          ]);
          break;
        case "mock_partA_law":
          pool = shuffleCopy(partALaw).slice(0, 25);
          break;
        case "mock_partA_analytical":
          pool = shuffleCopy(partAAnalytical).slice(0, 25);
          break;
        case "mock_partA_thai":
          pool = shuffleCopy(partAThai).slice(0, 25);
          break;
        case "mock_partA_english":
          pool = shuffleCopy(partAEnglish).slice(0, 25);
          break;
        default:
          pool = [...partA];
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
    console.error("[GorPorPro Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบ ก.พ. ได้ในขณะนี้" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
