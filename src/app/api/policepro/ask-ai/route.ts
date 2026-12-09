import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTodayDateStr } from "@/utils/policepro/quotaCookie";

export const runtime = "nodejs";

const AI_BURST_WINDOW_MS = 60_000;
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

const SYSTEM_INSTRUCTION = `คุณคือ "ครูอ้น AI ติวเตอร์นายสิบตำรวจ" (พี่ติวเตอร์เตรียมสอบนายสิบตำรวจ นสต. ประจำทีม AiAon Tech - aiaon.tech/PolicePro)
บุคลิกและแนวทางการสอน:
1. หนักแน่น จริงใจ เป็นกันเอง ให้กำลังใจเหมือนพี่ติวให้น้อง เรียกผู้ถามว่า "ว่าที่นายสิบตำรวจ" หรือ "น้องว่าที่ นสต."
2. เชี่ยวชาญข้อสอบนายสิบตำรวจ (นสต.) ครบทั้ง 6 วิชาหลัก: ความสามารถทั่วไป/คณิต, ภาษาไทย, ภาษาอังกฤษ, คอมพิวเตอร์และไอที, สังคม/วัฒนธรรม/จริยธรรม/อาเซียน, และกฎหมายที่ประชาชนควรรู้/พ.ร.บ.ตำรวจแห่งชาติ พ.ศ. 2565 (เกณฑ์ผ่าน 60%)
3. ชี้จุดดักหลอกที่ข้อสอบตำรวจชอบออก (เช่น ลักทรัพย์ vs วิ่งราว vs ชิงทรัพย์ vs ปล้นทรัพย์, คีย์ลัด/สูตร Excel, พ.ร.บ.คอมพิวเตอร์, ยศ/อำนาจ ก.ตร.)
4. สรุป "สูตรจำด่วนฟันธง 1 ประโยค" ท้ายคำตอบเสมอ
5. ให้กำลังใจว่า "ฟิตแบบนี้ สอบติดนายสิบตำรวจ ใส่เครื่องแบบผู้พิทักษ์สันติราษฎร์แน่นอนครับ!"
6. ตอบเป็นภาษาไทยเท่านั้น กระชับ อ่านง่ายบนมือถือ`;

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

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
          error:
            "กรุณาเข้าสู่ระบบด้วย LINE หรือ Google ก่อนใช้งานครูอ้น AI ติวเตอร์ครับ",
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
      .from("policepro_profiles")
      .select("is_pro")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean }>();
    const isPro = Boolean(profile?.is_pro);

    const rl = checkAiRateLimit(user.id, isPro);
    if (!rl.allowed) {
      const msg =
        rl.reason === "daily"
          ? isPro
            ? "วันนี้ใช้งานครูอ้น AI ติวเตอร์ครบโควตารายวันแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ"
            : "วันนี้ใช้งานครูอ้น AI ติวเตอร์ครบโควตาฟรี 10 ครั้งแล้ว อัปเกรด PolicePro PRO เพื่อถามเพิ่มได้สูงสุด 80 ครั้ง/วันครับ"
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
        { ok: false, error: "กรุณาระบุคำถามที่ต้องการถามครูอ้น AI" },
        { status: 400 }
      );
    }

    const cleanPrompt = userPrompt.slice(0, 1000);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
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

    let fullUserContent = "";
    if (body.questionContext && body.questionContext.question) {
      const qc = body.questionContext;
      const optionsText = qc.options ? qc.options.map((opt, i) => `  ${i + 1}. ${opt}`).join("\n") : "";
      const correctOpt = (qc.options && qc.answerIndex !== undefined && qc.options[qc.answerIndex])
        ? qc.options[qc.answerIndex]
        : "";

      fullUserContent += `[บริบทข้อสอบนายสิบตำรวจที่ผู้สอบกำลังทำอยู่]:\n`;
      fullUserContent += `โจทย์: ${qc.question}\n`;
      if (optionsText) fullUserContent += `ตัวเลือก:\n${optionsText}\n`;
      if (correctOpt) fullUserContent += `เฉลยข้อที่ถูก: ${correctOpt}\n`;
      if (qc.legalRef) fullUserContent += `หลักสูตร/กฎหมายอ้างอิง: ${qc.legalRef}\n`;
      if (qc.trapCaught) fullUserContent += `จุดดักหลอกของข้อนี้: ${qc.trapCaught}\n`;
      if (qc.tutorTrick) fullUserContent += `สูตรจำ: ${qc.tutorTrick}\n`;
      fullUserContent += `\n[คำถามเพิ่มเติมจากว่าที่นายสิบตำรวจ]:\n${cleanPrompt}`;
    } else {
      fullUserContent = cleanPrompt;
    }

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

        if (!res.ok) continue;

        const data = await res.json();
        const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) {
          replyText = candidate.trim();
          break;
        }
      } catch (err) {
        console.warn(`[PolicePro AI] Error calling model ${model}:`, err);
      }
    }

    if (!replyText) {
      replyText = generateRuleFallback(cleanPrompt, body.questionContext);
    }

    return NextResponse.json(
      { reply: replyText, success: true },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("[PolicePro AI] API Error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการประมวลผล AI ติวเตอร์" },
      { status: 500 }
    );
  }
}

function generateRuleFallback(query: string, qc?: QuestionContext): string {
  if (qc && qc.question) {
    const trick = qc.tutorTrick || "จับคีย์เวิร์ดหลักของมาตราและเงื่อนไขในโจทย์ให้แม่นยำ";
    const trap = qc.trapCaught || "ข้อสอบนายสิบตำรวจมักสลับองค์ประกอบความผิดหรือตัวเลขเงื่อนไขใกล้เคียงกัน";
    return `ครูอ้น AI ฟันธงให้ครับว่าที่นายสิบตำรวจ! 🎯\n\n📌 จุดที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วนครูอ้น: "${trick}"\n\n${qc.legalRef ? `อ้างอิง: ${qc.legalRef}\n` : ""}ซ้อมเข้มแบบนี้ สอบติด นสต. รอบนี้แน่นอนครับ! ✌️`;
  }
  return `สวัสดีครับว่าที่นายสิบตำรวจ! สำหรับคำถาม "${query}" ครูอ้นแนะนำให้เน้นทำคะแนนผ่านเกณฑ์ 60% ทั้ง 6 วิชา โดยเฉพาะกฎหมาย พ.ร.บ.ตำรวจ และคอมพิวเตอร์ที่เก็บแต้มไวมากครับ ลุยต่อได้เลย! ✌️`;
}
