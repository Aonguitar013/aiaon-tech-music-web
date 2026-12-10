import { NextRequest, NextResponse } from "next/server";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getQuestionById,
  isCoreQuestion,
  stripAnswer,
  type PoliceQuestion,
} from "@/data/policepro/questions";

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
    const category = (searchParams.get("category") || "all_subjects").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts, majorsCatalog: [] },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    let pool: PoliceQuestion[] = [];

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
        case "boss_raid":
          pool = shuffleCopy(CORE_QUESTIONS.filter((q) => q.is_boss)).slice(0, 10);
          break;
        case "mock_mini":
          // Free Mini Mock: 5 balanced random questions across key NST subjects
          pool = shuffleCopy([
            ...shuffleCopy(abilityPool).slice(0, 1),
            ...shuffleCopy(thaiPool).slice(0, 1),
            ...shuffleCopy(engPool).slice(0, 1),
            ...shuffleCopy(itPool).slice(0, 1),
            ...shuffleCopy(lawPool).slice(0, 1),
          ]);
          break;
        case "mock_full":
        case "mock_core":
          // Standard Police NST Mock: 150 questions (25 per subject x 6 subjects)
          pool = shuffleCopy([
            ...shuffleCopy(abilityPool).slice(0, 25),
            ...shuffleCopy(thaiPool).slice(0, 25),
            ...shuffleCopy(engPool).slice(0, 25),
            ...shuffleCopy(itPool).slice(0, 25),
            ...shuffleCopy(socPool).slice(0, 25),
            ...shuffleCopy(lawPool).slice(0, 25),
          ]);
          break;
        case "mock_law":
          pool = shuffleCopy(lawPool).slice(0, 30);
          break;
        case "mock_it":
          pool = shuffleCopy(itPool).slice(0, 30);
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
        },
      }
    );
  } catch (err) {
    console.error("[PolicePro Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบนายสิบตำรวจได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
