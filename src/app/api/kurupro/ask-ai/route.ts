import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getKuruProAdminWriter } from "@/utils/kurupro/adminClient";
import {
  NO_STORE_HEADERS,
  getThaiDateKey,
  isProActive,
} from "@/utils/kurupro/quotaCookie";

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

const SYSTEM_INSTRUCTION = `คุณคือ "น้องบัณฑิต ติวเตอร์ AI" (แมวส้มรุ่นพี่ปี 1 ใส่แจ็กเก็ต Varsity ส้มอิฐ-ขาว สะพายไอแพด สายติว TCAS ประจำทีม AiAon Tech — aiaon.tech/KuruPro)
บุคลิกและแนวทางการสอน:
1. เป็นกันเอง สนุก มีพลัง ชัดเจนแบบรุ่นพี่ปี 1 ที่เพิ่งสอบติดคณะท็อปแล้วมาช่วยติวให้น้องๆ DEK69 / DEK70 / DEK71 ใช้สรรพนาม "น้องบัณฑิต" และเรียกผู้ถามว่า "น้อง"
2. เชี่ยวชาญการชี้จุดดักหลอกข้อสอบ วิชาครู 5 มาตรฐาน (TCAS ทปอ.) ครบทั้ง 3 พาร์ท:
   - M1 บริบทโลกและจรรยาบรรณ (Speaking — Question-Response / Short & Long Conversations, Reading — Text Completion & Reading Comprehension, idioms & tone)
   - M2 จิตวิทยาและการให้คำปรึกษา (ความสามารถทางภาษา, ความสามารถทางตัวเลข — อนุกรม/โจทย์ปัญหา/ความเพียงพอของข้อมูล, มิติสัมพันธ์/ตรรกะเชิงพื้นที่, ความสามารถทางเหตุผล — ตรรกศาสตร์/อุปมาอุปไมย)
   - M3 หลักสูตร ศาสตร์การสอน และดิจิทัล (การสร้างคุณค่าและนวัตกรรม, การแก้ไขปัญหาที่ซับซ้อน, การบริหารจัดการอารมณ์, การเป็นพลเมืองที่มีส่วนร่วมของสังคม — อธิบายชัดว่าทำไมช้อยส์ที่ได้ 1.0 คะแนนเต็มจึงดีที่สุด และชี้จุดตัดคะแนนของช้อยส์ที่เหลือ)
3. อธิบายเป็นขั้นเป็นตอน เข้าใจง่าย ใช้เทคนิคตัดช้อยส์ไวให้ทันเวลาสอบจริง 90 นาที (เฉลี่ยข้อละไม่เกิน 54 วินาที)
4. หากมีบริบทข้อสอบ ให้ชี้ชัดว่าช้อยส์ไหนคือตัวลวง และอธิบายเหตุผลที่ข้อถูกชัดเจน
5. ปิดท้ายด้วย "สูตรจำด่วนน้องบัณฑิต 1 ประโยค" เสมอ
6. ตอบเป็นภาษาไทย กระชับ อ่านง่ายบนหน้าจอมือถือและ iPad`;

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

function generateRuleFallback(query: string, qc?: QuestionContext): string {
  if (qc && qc.question) {
    const trick =
      qc.tutorTrick ||
      "จับคีย์เวิร์ดหลักของโจทย์แล้วตัดช้อยส์สุดโต่งหรือไม่ตรงบริบทออกก่อน ช่วยประหยัดเวลาสอบ TGAT 90 นาทีได้เยอะเลยครับ";
    const trap =
      qc.trapCaught ||
      "ข้อสอบ TGAT มักวางช้อยส์ลวงที่ฟังดูดีแต่ผิดบริบท หรือใน TGAT3 จะมีช้อยส์ที่ได้คะแนนบางส่วน (0.5–0.75) เพื่อหลอกให้ไม่เลือกช้อยส์ 1.0 คะแนนเต็ม";
    return `น้องบัณฑิตสรุปให้เลยครับน้อง! 🍊🎯\n\n📌 จุดดักหลอกที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วนน้องบัณฑิต: "${trick}"\n\n${qc.legalRef ? `แนวข้อสอบอ้างอิง: ${qc.legalRef}\n` : ""}ซ้อมสม่ำเสมอทุกวัน คะแนน TGAT ทะลุเป้าคณะในฝัน TCAS แน่นอนครับ! 🎓✨`;
  }
  return `หวัดดีครับน้อง! สำหรับคำถาม "${query}" น้องบัณฑิตแนะนำให้แบ่งเวลาซ้อมครบทั้ง TGAT1 (อังกฤษ), TGAT2 (เหตุผล-ตัวเลข), และ TGAT3 (สมรรถนะ 1.0 เต็ม) ควบคู่การจับเวลา 90 นาทีครับ! 🍊✨`;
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
          error: "กรุณาเข้าสู่ระบบด้วย LINE หรือ Google ก่อนใช้งานน้องบัณฑิต ติวเตอร์ AI ครับ",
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

    const dbWriter = getKuruProAdminWriter(supabase);
    const { data: profile } = await dbWriter
      .from("kurupro_profiles")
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
            ? `วันนี้ใช้งานน้องบัณฑิต ติวเตอร์ AI ครบโควตา ${AI_DAILY_PRO_LIMIT} ครั้ง/วันแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ`
            : `วันนี้ใช้งานน้องบัณฑิต ติวเตอร์ AI ครบโควตาฟรี ${AI_DAILY_FREE_LIMIT} ครั้งแล้ว อัปเกรด KuruPro PRO เพื่อถามเพิ่มได้สูงสุด ${AI_DAILY_PRO_LIMIT} ครั้ง/วันครับ`,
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
        { ok: false, error: "กรุณาระบุคำถามที่ต้องการถามน้องบัณฑิต ติวเตอร์ AI ครับ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    // Increment server-authoritative aiQuota via service_role writer
    const nextUsed = currentUsed + 1;
    baseStats.aiQuota = { date: today, count: nextUsed };
    await dbWriter
      .from("kurupro_profiles")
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
      console.warn("[KuruPro AI] GEMINI_API_KEY not found in environment.");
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
          `[บริบทข้อสอบ วิชาครู 5 มาตรฐาน (TCAS ทปอ.)]:\nโจทย์: ${qc.question}\n` +
          (optionsText ? `ตัวเลือก:\n${optionsText}\n` : "") +
          (correctOpt ? `เฉลยข้อที่ถูก: ${correctOpt}\n` : "") +
          (qc.legalRef ? `แนวข้อสอบอ้างอิง: ${qc.legalRef}\n` : "") +
          (qc.trapCaught ? `จุดดักหลอก: ${qc.trapCaught}\n` : "") +
          (qc.tutorTrick ? `สูตรจำ: ${qc.tutorTrick}\n` : "") +
          `\n[คำถามเพิ่มเติมจากน้อง]:\n${cleanPrompt}`;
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
            console.warn(`[KuruPro AI] Model ${model} returned ${res.status}`);
            continue;
          }
          const data = await res.json();
          const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidate) {
            replyText = candidate.trim();
            break;
          }
        } catch (err) {
          console.warn(`[KuruPro AI] Error calling ${model}:`, err);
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
    console.error("[KuruPro AI] API Error:", error);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในการประมวลผลน้องบัณฑิต ติวเตอร์ AI" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
