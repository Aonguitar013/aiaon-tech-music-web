import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  buildRateLimitHeaders,
  checkArenaQuestionsRateLimit,
  createRateLimitResponse,
} from "@/utils/arenaRateLimit";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getPartAGroup,
  getPartBGroup,
  getQuestionById,
  isCoreQuestion,
  isPartAQuestion,
  stripAnswer,
  type KruQuestion,
} from "@/data/krurank/questions";
import {
  extractUnlockedMajors,
  getMajorQuestions,
  getMajorSpecByCategory,
  getMajorSpecByKey,
  getPublicMajorsSummary,
  isMajorFreeTrialQuestion,
  type MajorAddonKey,
} from "@/data/krurank/majors";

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
    const rl = checkArenaQuestionsRateLimit(req, "krurank");
    if (!rl.allowed) {
      return createRateLimitResponse(rl, "questions");
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "partA_all").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();
    const majorsCatalog = getPublicMajorsSummary();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts, majorsCatalog },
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

    // Check user's unlocked majors from Supabase when accessing major add-ons or personal drills
    const needsMajorEntitlement =
      Boolean(idsParam) ||
      category.startsWith("major_") ||
      category.startsWith("mock_major_");

    let unlockedMajors: MajorAddonKey[] = [];
    if (needsMajorEntitlement) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: prof } = await supabase
            .from("krurank_profiles")
            .select("stats_json")
            .eq("user_id", user.id)
            .maybeSingle<{ stats_json: unknown }>();
          unlockedMajors = extractUnlockedMajors(prof?.stats_json);
        }
      } catch {
        unlockedMajors = [];
      }
    }

    let pool: KruQuestion[] = [];
    let majorMeta: {
      key: MajorAddonKey;
      label: string;
      totalInMajor: number;
      freeTrialCount: number;
      isUnlocked: boolean;
      lockedCount: number;
      priceRegular: number;
      pricePro: number;
    } | null = null;

    if (idsParam) {
      // Specific IDs lookup (used for Personal Wrong Bank & Bookmarks drills)
      const uniqueIds = Array.from(
        new Set(
          idsParam
            .split(",")
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => Number.isFinite(n) && n > 0)
        )
      ).slice(0, 550);

      for (const id of uniqueIds) {
        const q = getQuestionById(id);
        if (!q) continue;
        if (isCoreQuestion(q)) {
          pool.push(q);
        } else {
          // Include major question in personal drill only if free trial or unlocked
          const majorSpec = getMajorSpecByCategory(q.category);
          if (
            isMajorFreeTrialQuestion(q) ||
            (majorSpec && unlockedMajors.includes(majorSpec.key))
          ) {
            pool.push(q);
          }
        }
      }
    } else if (category.startsWith("major_") || category.startsWith("mock_major_")) {
      const isMock = category.startsWith("mock_major_");
      const rawKey = category.replace(/^mock_major_/, "").replace(/^major_/, "");
      const spec = getMajorSpecByKey(rawKey);
      if (!spec) {
        return NextResponse.json(
          { ok: false, error: "ไม่พบวิชาเอกที่ระบุในระบบ Add-on" },
          { status: 404 }
        );
      }

      const allMajorQs = getMajorQuestions(spec.key);
      const isUnlocked = unlockedMajors.includes(spec.key);

      if (isMock && !isUnlocked) {
        return NextResponse.json(
          {
            ok: false,
            code: "MAJOR_LOCKED",
            majorKey: spec.key,
            error: `ปลดล็อก${spec.label}ก่อนเพื่อเข้าห้องสอบจำลองวิชาเอกครับ`,
          },
          { status: 403 }
        );
      }

      const allowedQs = isUnlocked
        ? allMajorQs
        : allMajorQs.slice(0, spec.freeTrialCount);
      pool = isMock ? shuffleCopy(allowedQs) : allowedQs;

      majorMeta = {
        key: spec.key,
        label: spec.label,
        totalInMajor: allMajorQs.length,
        freeTrialCount: Math.min(spec.freeTrialCount, allMajorQs.length),
        isUnlocked,
        lockedCount: Math.max(0, allMajorQs.length - allowedQs.length),
        priceRegular: spec.priceRegular,
        pricePro: spec.pricePro,
      };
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
        case "teacher_ethics":
        case "edu_law":
        case "gov_law":
        case "general_pa":
          pool = partALaw.filter((q) => getPartAGroup(q) === category);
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
        case "boss_raid":
          // Boss Raid: 10 shuffled high-trap Core questions (ภาค ก + ภาค ข)
          pool = shuffleCopy(CORE_QUESTIONS.filter((q) => q.isTrap)).slice(0, 10);
          break;
        case "mock_mini":
          // Free Mini Mock: 5 balanced random questions covering all 5 Core subjects (1 each)
          pool = shuffleCopy([
            ...shuffleCopy(partALaw).slice(0, 1),
            ...shuffleCopy(partAAnalytical).slice(0, 1),
            ...shuffleCopy(partAThai).slice(0, 1),
            ...shuffleCopy(partAEnglish).slice(0, 1),
            ...shuffleCopy(partB).slice(0, 1),
          ]);
          break;
        case "mock_partA":
          // Standard Part A Mock: 100 balanced questions (25 each across 4 Part A subjects, drawn from 420 pool)
          pool = shuffleCopy([
            ...shuffleCopy(partALaw).slice(0, 25),
            ...shuffleCopy(partAAnalytical).slice(0, 25),
            ...shuffleCopy(partAThai).slice(0, 25),
            ...shuffleCopy(partAEnglish).slice(0, 25),
          ]);
          break;
        case "mock_partA_law":
          pool = shuffleCopy(partALaw);
          break;
        case "mock_partA_analytical":
          pool = shuffleCopy(partAAnalytical);
          break;
        case "mock_partA_thai":
          pool = shuffleCopy(partAThai);
          break;
        case "mock_partA_english":
          pool = shuffleCopy(partAEnglish);
          break;
        case "mock_partB":
          pool = shuffleCopy(partB);
          break;
        case "mock_core":
          // Standard Full Core Mock: 200 balanced questions (Part A 100 [25x4] + Part B 100, drawn from 520 pool)
          pool = shuffleCopy([
            ...shuffleCopy(partALaw).slice(0, 25),
            ...shuffleCopy(partAAnalytical).slice(0, 25),
            ...shuffleCopy(partAThai).slice(0, 25),
            ...shuffleCopy(partAEnglish).slice(0, 25),
            ...shuffleCopy(partB),
          ]);
          break;
        default:
          // Default fallback to Part A (never expose locked major add-on questions)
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
        majorsCatalog,
        majorMeta,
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
    console.error("[KruRank Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบได้ในขณะนี้" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
