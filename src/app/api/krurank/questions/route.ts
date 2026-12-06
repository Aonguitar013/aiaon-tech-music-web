import { NextRequest, NextResponse } from "next/server";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getPartAGroup,
  getPartBGroup,
  getQuestionById,
  isCoreQuestion,
  stripAnswer,
  type KruQuestion,
} from "@/data/krurank/questions";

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
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "partA_all").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts },
        { status: 200, headers: { "Cache-Control": "no-store" } }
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
      ).slice(0, 220);

      for (const id of uniqueIds) {
        const q = getQuestionById(id);
        if (q && isCoreQuestion(q)) {
          pool.push(q);
        }
      }
    } else {
      const partA = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ก (กฎหมาย)"
      );
      const partB = CORE_QUESTIONS.filter(
        (q) => q.category === "ภาค ข (วิชาการศึกษา)"
      );

      switch (category) {
        case "core_all":
          pool = [...CORE_QUESTIONS];
          break;
        case "partA_all":
          pool = [...partA];
          break;
        case "teacher_ethics":
        case "edu_law":
        case "gov_law":
        case "general_pa":
          pool = partA.filter((q) => getPartAGroup(q) === category);
          break;
        case "partB_all":
          pool = [...partB];
          break;
        case "edu_curriculum":
        case "edu_psych":
        case "edu_measure":
        case "edu_research_qa":
        case "edu_tech_world":
          pool = partB.filter((q) => getPartBGroup(q) === category);
          break;
        case "traps_core":
          pool = CORE_QUESTIONS.filter((q) => q.isTrap);
          break;
        case "mock_mini":
          // Free Mini Mock: 5 random questions from Core 220 (3 Part A + 2 Part B mix)
          pool = shuffleCopy([
            ...shuffleCopy(partA).slice(0, 3),
            ...shuffleCopy(partB).slice(0, 2),
          ]);
          break;
        case "mock_partA":
          pool = shuffleCopy(partA);
          break;
        case "mock_partB":
          pool = shuffleCopy(partB);
          break;
        case "mock_core":
          pool = shuffleCopy(CORE_QUESTIONS);
          break;
        default:
          // Default fallback to Part A (never expose archived major add-on questions)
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
        questions,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (err) {
    console.error("[KruRank Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
