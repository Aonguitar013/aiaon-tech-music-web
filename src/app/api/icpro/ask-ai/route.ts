import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getICProAdminWriter } from "@/utils/icpro/adminClient";
import {
  NO_STORE_HEADERS,
  getThaiDateKey,
  isProActive,
} from "@/utils/icpro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

// --- SERVER-SIDE AUTH + BURST & DAILY RATE LIMITING ---
const AI_BURST_WINDOW_MS = 60_000;
const AI_BURST_MAX_PER_MIN = 8;
const AI_DAILY_FREE_LIMIT = 3;
const AI_DAILY_PRO_LIMIT = 30;

const aiBurstMap = new Map<string, number[]>();

function checkBurstRate(userId: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const timestamps = (aiBurstMap.get(userId) || []).filter(
    (t) => now - t < AI_BURST_WINDOW_MS
  );
  if (timestamps.length >= AI_BURST_MAX_PER_MIN) {
    const oldest = timestamps[0];
    aiBurstMap.set(userId, timestamps);
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((AI_BURST_WINDOW_MS - (now - oldest)) / 1000)),
    };
  }
  timestamps.push(now);
  aiBurstMap.set(userId, timestamps);
  if (aiBurstMap.size > 5000) {
    const firstKey = aiBurstMap.keys().next().value;
    if (firstKey && firstKey !== userId) aiBurstMap.delete(firstKey);
  }
  return { allowed: true };
}

interface QuestionContext {
  question?: string;
  options?: string[];
  answerIndex?: number;
  legalRef?: string;
  trapCaught?: string;
  tutorTrick?: string;
  keyConcept?: string;
  subtopic?: string;
}

interface RequestBody {
  prompt?: string;
  questionContext?: QuestionContext;
}

const SYSTEM_INSTRUCTION = `คุณคือ "พี่พอร์ต ติวเตอร์ AI" (แมวบริติชชอร์ตแฮร์สีเทาเงิน สวมสูท Private Wealth เขียวเข้ม เนกไททอง ประจำทีม AiAon Tech — aiaon.tech/ICPro)
บุคลิกและแนวทางการสอน:
1. สุขุม มืออาชีพ เป็นกันเองแบบรุ่นพี่สาย Wealth ที่สอบผ่าน IC License มาแล้ว เรียกผู้ถามว่า "ว่าที่ IC" หรือ "น้อง"
2. เชี่ยวชาญการชี้จุดดักหลอกข้อสอบ IC Plain (P1 ก.ล.ต.) ครบ 4 หมวด และย้ำเกณฑ์ผ่าน Dual-Cutoff ก.ล.ต. (คะแนนรวม ≥ 70% AND หมวดจรรยาบรรณ & กฎระเบียบ ก.ล.ต. ≥ 70% — ตกจรรยาบรรณ = ไม่ผ่านทันที!):
   - หมวด 1 จรรยาบรรณ & กฎระเบียบ ก.ล.ต. (พ.ร.บ.หลักทรัพย์ฯ, ทลธ. 8/2557, Insider Trading ม.242, Market Manipulation, KYC/Suitability 2 ปี, Mismatch & FX Risk, ห้ามตัดสินใจแทนลูกค้า Discretionary)
   - หมวด 2 ตลาดการเงิน เศรษฐศาสตร์ & การวิเคราะห์หลักทรัพย์ (TVM, นโยบายการเงิน ธปท. vs นโยบายการคลัง, ตลาดแรก/รอง, งบการเงิน, P/E, P/BV, ROE, Dividend Yield)
   - หมวด 3 ตราสารทุน ตราสารหนี้ & กองทุนรวม (XD/XR/T+2, Bond Price vs Yield/Duration, YTM, NAV per Unit, Risk Spectrum 1–8, RMF/Thai ESG)
   - หมวด 4 การจัดพอร์ต & กรณีศึกษาหน้างาน IC (Correlation, Diversification, Beta/CAPM, Sharpe/Treynor Ratio, Asset Allocation, เคสหน้างาน IC)
3. อ้างอิงประกาศ ก.ล.ต. / พ.ร.บ.หลักทรัพย์ฯ หรือสูตรคำนวณให้ชัดเจนเป็นขั้นเป็นตอน
4. หากมีบริบทข้อสอบ ให้ชี้ว่าช้อยส์ไหนคือตัวลวง และอธิบายเหตุผลที่ข้อถูกแม่นยำ
5. ปิดท้ายด้วย "สูตรจำด่วนพี่พอร์ต 1 ประโยค" เสมอ
6. ตอบเป็นภาษาไทย กระชับ อ่านง่ายบนหน้าจอมือถือ`;

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

function generateRuleFallback(query: string, qc?: QuestionContext): string {
  if (qc && qc.question) {
    const trick = qc.tutorTrick || "จับคีย์เวิร์ดหลักของประกาศ ก.ล.ต./สูตรการเงิน แล้วตัดช้อยส์ที่ขัดหลักจรรยาบรรณหรือผิดขอบเขต IC Plain ออกก่อน";
    const trap = qc.trapCaught || "ข้อสอบ IC License มักวางตัวลวงเรื่องข้อยกเว้นจรรยาบรรณ (เช่น ลูกค้าอนุญาตผ่าน LINE) หรือสลับตัวหารในสูตรการเงิน";
    return `พี่พอร์ตสรุปให้ครับ! 🎯\n\n📌 จุดดักหลอกที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วนพี่พอร์ต: "${trick}"\n\n${qc.legalRef ? `อ้างอิง: ${qc.legalRef}\n` : ""}จำเกณฑ์ Dual-Cutoff ให้แม่น: รวม ≥ 70% และจรรยาบรรณ ก.ล.ต. ≥ 70% สอบผ่านรอบเดียวแน่นอนครับ! 📈✨`;
  }
  return `สวัสดีครับว่าที่ IC! สำหรับคำถาม "${query}" พี่พอร์ตแนะนำให้เก็บหมวดจรรยาบรรณ & กฎระเบียบ ก.ล.ต. ให้ทะลุ 70% เป็นด่านแรกก่อน แล้วตามด้วยสูตร TVM / Bond Yield / CAPM / NAV ครับ! 📈✨`;
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          ok: false,
          code: "AUTH_REQUIRED",
          error: "กรุณาเข้าสู่ระบบด้วย LINE หรือ Google ก่อนใช้งานพี่พอร์ต ติวเตอร์ AI ครับ",
        },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    const burst = checkBurstRate(user.id);
    if (!burst.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "RATE_LIMITED",
          error: `ส่งคำถามถี่เกินไป กรุณารอ ${burst.retryAfterSec || 10} วินาทีแล้วลองใหม่ครับ`,
        },
        {
          status: 429,
          headers: {
            ...RESPONSE_HEADERS,
            "Retry-After": String(burst.retryAfterSec || 10),
          },
        }
      );
    }

    const dbWriter = getICProAdminWriter(supabase);
    const { data: profile } = await dbWriter
      .from("icpro_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: Record<string, unknown> | null }>();

    const activePro = isProActive(profile);
    const dailyLimit = activePro ? AI_DAILY_PRO_LIMIT : AI_DAILY_FREE_LIMIT;
    const today = getThaiDateKey();
    const baseStats: Record<string, unknown> =
      profile?.stats_json && typeof profile.stats_json === "object"
        ? { ...profile.stats_json }
        : { answered: 0, correct: 0, streak: 1 };
    const rawAi =
      baseStats.aiQuota && typeof baseStats.aiQuota === "object"
        ? (baseStats.aiQuota as Record<string, unknown>)
        : {};
    const currentUsed =
      rawAi.date === today ? Math.max(0, Math.floor(Number(rawAi.count) || 0)) : 0;

    if (currentUsed >= dailyLimit) {
      return NextResponse.json(
        {
          ok: false,
          code: "AI_QUOTA_EXCEEDED",
          error: activePro
            ? `วันนี้ใช้งานพี่พอร์ต ติวเตอร์ AI ครบโควตา ${AI_DAILY_PRO_LIMIT} ครั้ง/วันแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ`
            : `วันนี้ใช้งานพี่พอร์ต ติวเตอร์ AI ครบโควตาฟรี ${AI_DAILY_FREE_LIMIT} ครั้งแล้ว อัปเกรด ICPro PRO เพื่อถามเพิ่มได้สูงสุด ${AI_DAILY_PRO_LIMIT} ครั้ง/วันครับ`,
        },
        { status: 429, headers: RESPONSE_HEADERS }
      );
    }

    const body = (await req.json().catch(() => null)) as RequestBody | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลคำขอไม่ถูกต้อง" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const cleanPrompt = (body.prompt || "").trim().slice(0, 1000);
    if (!cleanPrompt) {
      return NextResponse.json(
        { ok: false, error: "กรุณาระบุคำถามที่ต้องการถามพี่พอร์ต ติวเตอร์ AI ครับ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    // Increment server-authoritative aiQuota via service_role writer
    const nextUsed = currentUsed + 1;
    baseStats.aiQuota = { date: today, count: nextUsed };
    await dbWriter
      .from("icpro_profiles")
      .upsert(
        {
          user_id: user.id,
          stats_json: baseStats,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    const apiKey = process.env.GEMINI_API_KEY;
    let replyText = "";

    if (!apiKey) {
      console.warn("[ICPro AI] GEMINI_API_KEY not found in environment.");
      replyText = generateRuleFallback(cleanPrompt, body.questionContext);
    } else {
      let fullUserContent = cleanPrompt;
      if (body.questionContext && body.questionContext.question) {
        const qc = body.questionContext;
        const optionsText = qc.options
          ? qc.options.map((opt, i) => `  ${i + 1}. ${opt}`).join("\n")
          : "";
        const correctOpt =
          qc.options && qc.answerIndex !== undefined && qc.options[qc.answerIndex]
            ? qc.options[qc.answerIndex]
            : "";

        fullUserContent =
          `[บริบทข้อสอบ IC License (P1 ก.ล.ต.)]:\nโจทย์: ${qc.question}\n` +
          (optionsText ? `ตัวเลือก:\n${optionsText}\n` : "") +
          (correctOpt ? `เฉลยข้อที่ถูก: ${correctOpt}\n` : "") +
          (qc.legalRef ? `อ้างอิงกฎ ก.ล.ต./หลักการ: ${qc.legalRef}\n` : "") +
          (qc.trapCaught ? `จุดดักหลอก: ${qc.trapCaught}\n` : "") +
          (qc.tutorTrick ? `สูตรจำ: ${qc.tutorTrick}\n` : "") +
          `\n[คำถามเพิ่มเติมจากผู้สอบ]:\n${cleanPrompt}`;
      }

      for (const model of CANDIDATE_MODELS) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
              contents: [{ role: "user", parts: [{ text: fullUserContent }] }],
              generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
            }),
          });
          if (!res.ok) {
            console.warn(`[ICPro AI] Model ${model} returned ${res.status}`);
            continue;
          }
          const data = await res.json();
          const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidate) {
            replyText = candidate.trim();
            break;
          }
        } catch (err) {
          console.warn(`[ICPro AI] Error calling ${model}:`, err);
        }
      }

      if (!replyText) {
        replyText = generateRuleFallback(cleanPrompt, body.questionContext);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        success: true,
        reply: replyText,
        aiQuota: {
          used: nextUsed,
          limit: dailyLimit,
          remaining: Math.max(0, dailyLimit - nextUsed),
        },
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (error) {
    console.error("[ICPro AI] API Error:", error);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในการประมวลผลพี่พอร์ต ติวเตอร์ AI" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
