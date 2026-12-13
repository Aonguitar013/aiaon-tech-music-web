import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  CORE_QUESTIONS,
  getCoreCategoryCounts,
  getQuestionById,
  isCoreQuestion,
  stripAnswer,
  type ICProQuestion,
} from "@/data/icpro/questions";
import { ICPRO_MOCK_MODES } from "@/data/icpro/tracks";
import { isProActive, NO_STORE_HEADERS } from "@/utils/icpro/quotaCookie";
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
): ICProQuestion[] {
  const picked: ICProQuestion[] = [];
  for (const [catName, count] of Object.entries(distribution)) {
    const bucket = CORE_QUESTIONS.filter((q) => q.category === catName);
    picked.push(...shuffleCopy(bucket).slice(0, count));
  }
  return shuffleCopy(picked);
}

export async function GET(req: NextRequest) {
  try {
    const rl = checkArenaQuestionsRateLimit(req, "icpro");
    if (!rl.allowed) {
      return createRateLimitResponse(rl, "questions", RESPONSE_HEADERS);
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "core_all").trim();
    const idsParam = (searchParams.get("ids") || "").trim();
    const countsOnly = searchParams.get("countsOnly") === "1";

    const counts = getCoreCategoryCounts();

    if (countsOnly) {
      return NextResponse.json(
        { ok: true, counts },
        { status: 200, headers: { ...RESPONSE_HEADERS, ...buildRateLimitHeaders(rl) } }
      );
    }

    // PRO Entitlement Gate for Full Mock (100 Qs / 150 min) & Subject Mocks
    if (
      category === "mock_full" ||
      category === "mock_core" ||
      category === "mock_ethics_sec_regulation" ||
      category === "mock_financial_markets_econ_analysis" ||
      category === "mock_equity_bond_mutual_fund" ||
      category === "mock_portfolio_ic_case_study"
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
              "ห้องสอบจำลอง Full Mock 100 ข้อ / 150 นาที (OMR 2B) สำหรับสมาชิก ICPro PRO เท่านั้น — เข้าสู่ระบบเพื่อทดลอง Mini Mock ฟรีได้ก่อนครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }

      const { data: profile } = await supabase
        .from("icpro_profiles")
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();

      if (!isProActive(profile)) {
        return NextResponse.json(
          {
            ok: false,
            code: "PRO_REQUIRED",
            error:
              "อัปเกรด ICPro PRO เพื่อปลดล็อกห้องสอบจำลอง Full Mock 100 ข้อ / 150 นาที ตรวจเกณฑ์ Dual-Cutoff ก.ล.ต. จริงครับ",
          },
          { status: 403, headers: RESPONSE_HEADERS }
        );
      }
    }

    let pool: ICProQuestion[] = [];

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
      const ethicsSec = CORE_QUESTIONS.filter(
        (q) => q.category === "จรรยาบรรณ & กฎระเบียบ ก.ล.ต."
      );
      const financialMarkets = CORE_QUESTIONS.filter(
        (q) => q.category === "ตลาดการเงิน เศรษฐศาสตร์ & การวิเคราะห์หลักทรัพย์"
      );
      const equityBondFund = CORE_QUESTIONS.filter(
        (q) => q.category === "ตราสารทุน ตราสารหนี้ & กองทุนรวม"
      );
      const portfolioCase = CORE_QUESTIONS.filter(
        (q) => q.category === "การจัดพอร์ต & กรณีศึกษาหน้างาน IC"
      );

      switch (category) {
        case "core_all":
        case "all_subjects":
          pool = [...CORE_QUESTIONS];
          break;
        case "ethics_sec_regulation":
          pool = [...ethicsSec];
          break;
        case "financial_markets_econ_analysis":
          pool = [...financialMarkets];
          break;
        case "equity_bond_mutual_fund":
          pool = [...equityBondFund];
          break;
        case "portfolio_ic_case_study":
          pool = [...portfolioCase];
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
          pool = buildDistributedMockPool(ICPRO_MOCK_MODES.mini.distribution);
          break;
        case "mock_full":
        case "mock_core":
          pool = buildDistributedMockPool(ICPRO_MOCK_MODES.full.distribution);
          break;
        case "mock_ethics_sec_regulation":
          pool = shuffleCopy(ethicsSec).slice(0, 30);
          break;
        case "mock_financial_markets_econ_analysis":
          pool = shuffleCopy(financialMarkets).slice(0, 25);
          break;
        case "mock_equity_bond_mutual_fund":
          pool = shuffleCopy(equityBondFund).slice(0, 25);
          break;
        case "mock_portfolio_ic_case_study":
          pool = shuffleCopy(portfolioCase).slice(0, 20);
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
    console.error("[ICPro Questions API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคลังข้อสอบ IC License ได้ในขณะนี้" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
