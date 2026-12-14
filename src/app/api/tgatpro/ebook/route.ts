import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import {
  NO_STORE_HEADERS,
  isProActive,
} from "@/utils/tgatpro/quotaCookie";
import {
  TGATPRO_CATEGORIES,
  TGATPRO_QUESTIONS,
  type TGATProQuestion,
} from "@/data/tgatpro/questions";
import {
  checkArenaQuestionsRateLimit,
  createRateLimitResponse,
} from "@/utils/arenaRateLimit";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const SAMPLE_PER_CATEGORY = 8; // 8 x 3 = 24 free curated sample questions

function parseTrapRate(val: string | undefined): number {
  const m = String(val || "0").match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

function selectCuratedSample(questions: TGATProQuestion[]): TGATProQuestion[] {
  const byCat = new Map<string, TGATProQuestion[]>();
  for (const q of questions) {
    const arr = byCat.get(q.category) || [];
    arr.push(q);
    byCat.set(q.category, arr);
  }
  const selected: TGATProQuestion[] = [];
  for (const cat of TGATPRO_CATEGORIES) {
    const catQs = byCat.get(cat) || [];
    const ranked = [...catQs]
      .sort((a, b) => {
        const bossDiff = (b.is_boss ? 1 : 0) - (a.is_boss ? 1 : 0);
        if (bossDiff !== 0) return bossDiff;
        const trapDiff = parseTrapRate(b.trapRate) - parseTrapRate(a.trapRate);
        if (trapDiff !== 0) return trapDiff;
        return a.id - b.id;
      })
      .slice(0, SAMPLE_PER_CATEGORY)
      .sort((a, b) => a.id - b.id);
    selected.push(...ranked);
  }
  return selected;
}

const TGATPRO_CHEAT_SHEET = [
  {
    part: "TGAT1 การสื่อสารภาษาอังกฤษ",
    color: "#C2410C",
    bullets: [
      "เจอ Would/Do you mind...? ถ้าอนุญาตต้องตอบปฏิเสธ (Not at all / No, go ahead) ห้ามตอบ Yes!",
      "ตอบคำขอบคุณใช้ Don't mention it / Anytime ส่วน Never mind ใช้ตอบคำขอโทษเท่านั้น",
      "Reading หา Main Idea ให้เช็กประโยคแรก + ประโยคท้าย + คำเชื่อมขัดแย้ง (However, Yet, Although)",
      "ข้อ Vocab in Context ให้ดูความหมายจากบริบท (Contrast / Cause-Effect) อย่ารีบแปลตรงตัว",
    ],
  },
  {
    part: "TGAT2 การคิดอย่างมีเหตุผล",
    color: "#0F766E",
    bullets: [
      "อนุกรมตัวเลข: เช็กผลต่างชั้นที่ 1–2 ก่อน ถ้าแกว่งขึ้นลงให้แยกดูชุดเว้นชุด (เลขคู่/เลขคี่)",
      "ตรรกศาสตร์ (ถ้า P แล้ว Q): สมมูลกับ (~Q → ~P) เท่านั้น! ระวังหลอกกลับหน้าหลัง (Q → P) ผิด!",
      "โจทย์ร้อยละ/กำไร-ขาดทุน: เช็กฐาน 100% เสมอว่าเทียบจาก 'ทุน' หรือ 'ราคาตั้งขาย'",
      "มิติสัมพันธ์/พับกล่อง: หน้าตรงข้ามกันไม่มีทางติดกัน ตัดช้อยส์ที่เอาหน้าตรงข้ามมาชิดกันออกก่อน",
    ],
  },
  {
    part: "TGAT3 สมรรถนะการทำงาน",
    color: "#1D4ED8",
    bullets: [
      "ข้อสอบแบบให้คะแนนลดหลั่น (1.0 / 0.75 / 0.5 / 0.25): มองหาช้อยส์ที่ 'แก้ปัญหาเชิงระบบ + ไม่โทษคน + ยั่งยืน'",
      "หลักการสร้างคุณค่า (Value Creation): เริ่มจาก Empathy เข้าใจผู้ใช้จริง ก่อนกระโดดไปคิดโซลูชัน",
      "การบริหารอารมณ์ (EQ): รับฟังโดยไม่ตัดสิน → แยกข้อเท็จจริงออกจากอารมณ์ → หาทางออกร่วมกัน",
      "ความเป็นพลเมือง (Civic Engagement): ยึดประโยชน์ส่วนรวม ความโปร่งใส และความยั่งยืนระยะยาว",
    ],
  },
];

export async function GET(req: NextRequest) {
  const rl = checkArenaQuestionsRateLimit(req, "tgatpro");
  if (!rl.allowed) {
    return createRateLimitResponse(rl, "questions", RESPONSE_HEADERS);
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let isPro = false;
    let unlocked = false;
    let displayName = "";

    if (user) {
      const dbReader = getTGATProAdminWriter(supabase);
      const { data: profile } = await dbReader
        .from("tgatpro_profiles")
        .select("is_pro, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      if (profile) {
        isPro = isProActive(profile);
        displayName = profile.display_name || "";
        const stats =
          profile.stats_json && typeof profile.stats_json === "object"
            ? profile.stats_json
            : {};
        unlocked = Boolean(stats.unlocked_ebook);
      }
    }

    const totalQuestions = TGATPRO_QUESTIONS.length;
    const sampleQuestions = selectCuratedSample(TGATPRO_QUESTIONS);
    const sampleIdSet = new Set(sampleQuestions.map((q) => q.id));

    // Zero-Trust: NEVER send locked questions to unauthenticated/non-unlocked clients
    const visibleQuestions = unlocked ? TGATPRO_QUESTIONS : sampleQuestions;

    const topTraps = [...visibleQuestions]
      .sort(
        (a, b) =>
          parseTrapRate(b.trapRate) - parseTrapRate(a.trapRate) ||
          (b.is_boss ? 1 : 0) - (a.is_boss ? 1 : 0)
      )
      .slice(0, unlocked ? 20 : 12)
      .map((q) => ({
        id: q.id,
        category: q.category,
        subject: q.subject,
        subtopic: q.subtopic,
        trapRate: q.trapRate,
        trapCaught: q.aiExplanation.trapCaught,
        tutorTrick: q.aiExplanation.tutorTrick,
      }));

    // Safe teasers ONLY (metadata only — ZERO question text, ZERO options, ZERO answers)
    const lockedTeasers = unlocked
      ? []
      : TGATPRO_QUESTIONS.filter((q) => !sampleIdSet.has(q.id))
          .slice(0, 9)
          .map((q) => ({
            id: q.id,
            category: q.category,
            subject: q.subject,
            subtopic: q.subtopic,
            trapRate: q.trapRate,
            is_boss: Boolean(q.is_boss),
          }));

    return NextResponse.json(
      {
        ok: true,
        slug: "tgatpro",
        arenaName: "TGATPro",
        bookTitle: "คัมภีร์ดักหลอก TGAT 1-2-3 (เฉลย 4 มิติ • ฉบับ Living Book)",
        mascotName: "พี่ส้มจี๊ด",
        authenticated: Boolean(user),
        userEmail: user?.email || "",
        displayName,
        isPro,
        unlocked,
        totalQuestions,
        sampleCount: sampleQuestions.length,
        lockedCount: unlocked ? 0 : totalQuestions - sampleQuestions.length,
        pricing: {
          standardPriceThb: 149,
          proMemberPriceThb: 99,
          activePriceThb: isPro ? 99 : 149,
          activePlanId: isPro ? "ebook_99" : "ebook_149",
          promptPayNumber: "0987262942",
        },
        categories: TGATPRO_CATEGORIES,
        cheatSheet: TGATPRO_CHEAT_SHEET,
        topTraps,
        questions: visibleQuestions,
        lockedTeasers,
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[TGATPro E-Book API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถโหลดคัมภีร์ E-Book ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งครับ" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
