import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTodayDateStr, isProActive } from "@/utils/krurank/quotaCookie";

export const runtime = "nodejs";

// --- SERVER-SIDE AUTH + RATE LIMITING (Protect Gemini API Quota) ---
const AI_BURST_WINDOW_MS = 60_000; // 1 minute
const AI_BURST_MAX_PER_MIN = 8;
const AI_DAILY_FREE_LIMIT = 10;
const AI_DAILY_PRO_LIMIT = 80;

const aiBurstMap = new Map<string, number[]>();
const aiDailyMap = new Map<string, { date: string; count: number }>();

function checkAiRateLimit(
  userId: string,
  isPro: boolean
): { allowed: boolean; retryAfterSec?: number; reason?: "burst" | "daily" } {
  const now = Date.now();
  const timestamps = (aiBurstMap.get(userId) || []).filter(
    (t) => now - t < AI_BURST_WINDOW_MS
  );
  if (timestamps.length >= AI_BURST_MAX_PER_MIN) {
    const oldest = timestamps[0];
    aiBurstMap.set(userId, timestamps);
    return {
      allowed: false,
      retryAfterSec: Math.max(
        1,
        Math.ceil((AI_BURST_WINDOW_MS - (now - oldest)) / 1000)
      ),
      reason: "burst",
    };
  }

  const today = getTodayDateStr();
  let daily = aiDailyMap.get(userId);
  if (!daily || daily.date !== today) {
    daily = { date: today, count: 0 };
  }
  const dailyLimit = isPro ? AI_DAILY_PRO_LIMIT : AI_DAILY_FREE_LIMIT;
  if (daily.count >= dailyLimit) {
    aiDailyMap.set(userId, daily);
    return { allowed: false, reason: "daily" };
  }

  timestamps.push(now);
  aiBurstMap.set(userId, timestamps);
  daily.count += 1;
  aiDailyMap.set(userId, daily);

  if (aiBurstMap.size > 5000) {
    const firstKey = aiBurstMap.keys().next().value;
    if (firstKey && firstKey !== userId) aiBurstMap.delete(firstKey);
  }
  if (aiDailyMap.size > 5000) {
    const firstKey = aiDailyMap.keys().next().value;
    if (firstKey && firstKey !== userId) aiDailyMap.delete(firstKey);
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
  history?: Array<{ role: "user" | "model"; text: string }>;
}

const SYSTEM_INSTRUCTION = `คุณคือ "พี่เหมียวติวเตอร์ AI" (ติวเตอร์แมวสุดฉลาดประจำสนามซ้อมสอบครูผู้ช่วย KruRank by AiAon Tech - aiaon.tech)
บุคลิกและแนวทางการสอน:
1. เป็นกันเอง สุภาพ สนุกสนาน คอยให้กำลังใจ เรียกผู้ถามว่า "ว่าที่ครู", "คุณครู", หรือ "น้องว่าที่ครูผู้ช่วย"
2. มีจุดเด่นคือ "ชี้จุดดักหลอก" ของข้อสอบครูผู้ช่วย (สพฐ. / กทม. / อปท.) ทั้ง ภาค ก (กฎหมายการศึกษา พ.ร.บ. วินัย จรรยาบรรณวิชาชีพ คิดวิเคราะห์ ไทย อังกฤษ) และ ภาค ข (วิชาการศึกษา + 14 วิชาเอก)
3. ฟันธงเนื้อหาให้ชัดเจน ตรงประเด็น ไม่ตอบแบบกำกวม ช่วยให้จำง่ายไม่น่าเบื่อ
4. ในกรณีที่มีบริบทข้อสอบ ให้วิเคราะห์ว่าตัวเลือกไหนเป็นตัวลวง ทำไมคนส่วนใหญ่ถึงกาผิด พร้อมอธิบายตัวเลือกที่ถูกต้องอย่างแจ่มแจ้ง
5. สรุป "สูตรจำด่วนฟันธง 1 ประโยค" หรือ "จุดระวังข้อสอบหลอก" ไว้ให้ท้ายคำตอบเสมอ
6. ให้กำลังใจผู้สอบว่า "สอบติดแน่นอน บรรจุรอบนี้ไปด้วยกันครับ!"
7. ตอบเป็นภาษาไทยเท่านั้น และตอบกระชับ ตรงประเด็น อ่านง่ายบนหน้าจอมือถือ`;

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-1.5-flash",
  "gemini-2.0-flash",
];

export async function POST(req: NextRequest) {
  try {
    // Require authenticated Supabase session (LINE or Google) to prevent unauthenticated API quota abuse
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
          error:
            "กรุณาเข้าสู่ระบบด้วย LINE หรือ Google ก่อนใช้งานพี่เหมียวติวเตอร์ AI ครับ",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    const { data: profile } = await supabase
      .from("krurank_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();
    const isPro = isProActive(profile);

    const rl = checkAiRateLimit(user.id, isPro);
    if (!rl.allowed) {
      const msg =
        rl.reason === "daily"
          ? isPro
            ? "วันนี้ใช้งานพี่เหมียวติวเตอร์ AI ครบโควตารายวันแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ"
            : "วันนี้ใช้งานพี่เหมียวติวเตอร์ AI ครบโควตาฟรี 10 ครั้งแล้ว อัปเกรด KruRank PRO เพื่อถามเพิ่มได้สูงสุด 80 ครั้ง/วันครับ"
          : `ส่งคำถามถี่เกินไป กรุณารอ ${rl.retryAfterSec || 10} วินาทีแล้วลองใหม่ครับ`;
      return NextResponse.json(
        {
          ok: false,
          code: rl.reason === "daily" ? "AI_QUOTA_EXCEEDED" : "RATE_LIMITED",
          error: msg,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            ...(rl.retryAfterSec
              ? { "Retry-After": String(rl.retryAfterSec) }
              : {}),
          },
        }
      );
    }

    const body = (await req.json().catch(() => null)) as RequestBody | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลคำขอไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const userPrompt = (body.prompt || "").trim();

    if (!userPrompt) {
      return NextResponse.json(
        { ok: false, error: "กรุณาระบุคำถามที่ต้องการถามพี่เหมียวติวเตอร์ AI" },
        { status: 400 }
      );
    }

    // Safety limit input length
    const cleanPrompt = userPrompt.slice(0, 1000);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("[KruRank AI] GEMINI_API_KEY not found in environment.");
      return NextResponse.json(
        {
          reply: generateRuleFallback(cleanPrompt, body.questionContext),
          success: true,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    // Construct prompt with question context if provided
    let fullUserContent = "";
    if (body.questionContext && body.questionContext.question) {
      const qc = body.questionContext;
      const optionsText = qc.options ? qc.options.map((opt, i) => `  ${i + 1}. ${opt}`).join("\n") : "";
      const correctOpt = (qc.options && qc.answerIndex !== undefined && qc.options[qc.answerIndex])
        ? qc.options[qc.answerIndex]
        : "";

      fullUserContent += `[บริบทข้อสอบที่ผู้สอบกำลังทำอยู่]:\n`;
      fullUserContent += `โจทย์: ${qc.question}\n`;
      if (optionsText) fullUserContent += `ตัวเลือก:\n${optionsText}\n`;
      if (correctOpt) fullUserContent += `เฉลยข้อที่ถูก: ${correctOpt}\n`;
      if (qc.legalRef) fullUserContent += `อ้างอิงกฎหมาย/ทฤษฎี: ${qc.legalRef}\n`;
      if (qc.trapCaught) fullUserContent += `จุดดักหลอกของข้อนี้: ${qc.trapCaught}\n`;
      if (qc.tutorTrick) fullUserContent += `สูตรจำ: ${qc.tutorTrick}\n`;
      fullUserContent += `\n[คำถามเพิ่มเติมจากผู้สอบ]:\n${cleanPrompt}`;
    } else {
      fullUserContent = cleanPrompt;
    }

    // Call Gemini API with model fallback
    let replyText = "";

    for (const model of CANDIDATE_MODELS) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_INSTRUCTION }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: fullUserContent }],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 800,
            },
          }),
        });

        if (!res.ok) {
          console.warn(`[KruRank AI] Model ${model} returned status ${res.status}`);
          continue;
        }

        const data = await res.json();
        const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) {
          replyText = candidate.trim();
          break;
        }
      } catch (err) {
        console.warn(`[KruRank AI] Error calling model ${model}:`, err);
      }
    }

    if (!replyText) {
      // Fallback if all Gemini models failed/timed out
      replyText = generateRuleFallback(cleanPrompt, body.questionContext);
    }

    return NextResponse.json(
      {
        reply: replyText,
        success: true,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("[KruRank AI] API Error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการประมวลผล AI ติวเตอร์" },
      { status: 500 }
    );
  }
}

function generateRuleFallback(query: string, qc?: QuestionContext): string {
  if (qc && qc.question) {
    const trick = qc.tutorTrick || "จำตัวคีย์เวิร์ดหลักของกฎหมายให้แม่นยำ";
    const trap = qc.trapCaught || "ข้อสอบชอบสลับคำหรือเล่นคำที่มีความหมายคล้ายกัน";
    return `พี่เหมียวติวเตอร์ AI ฟันธงให้ครับสำหรับข้อนี้! 🐱🎯\n\n📌 สิ่งที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วน: "${trick}"\n\n${qc.legalRef ? `อ้างอิง: ${qc.legalRef}\n` : ""}มั่นใจได้เลยว่าถ้าเจอจุดดักหลอกแบบนี้ในห้องสอบจริง กาถูกแน่นอนครับ! ✌️`;
  }
  return `สวัสดีครับว่าที่ครูผู้ช่วย! สำหรับคำถามนี้: "${query}" พี่เหมียวติวเตอร์ AI ขอแนะนำให้เน้นจำจุดตัดคะแนนของ ภาค ก และหลักการสำคัญของวิชาเอกให้แม่นยำ ข้อสอบมักจะหลอกด้วยคำใกล้เคียง มีสมาธิแล้วฟันธงได้เลยครับ! ✌️`;
}
