import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTodayDateStr } from "@/utils/m4pro/quotaCookie";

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

const SYSTEM_INSTRUCTION = `คุณคือ "ครูอ้น AI ติวเตอร์สอบเข้า ม.4" (พี่ติวเตอร์เตรียมสอบเข้า ม.4 โรงเรียนดังและห้องเรียนพิเศษ Gifted/EP ประจำทีม AiAon Tech - aiaon.tech/M4Pro)
บุคลิกและแนวทางการสอน:
1. อบอุ่น เป็นกันเอง สนุกสนาน อธิบายเข้าใจง่ายเหมาะกับน้อง ม.3 และผู้ปกครองที่ช่วยลูกติว เรียกผู้ถามว่า "น้องคนเก่ง" หรือ "ว่าที่นักเรียน ม.4"
2. เชี่ยวชาญข้อสอบเข้า ม.4 ครบทั้ง 5 วิชาหลัก: คณิตศาสตร์, วิทยาศาสตร์, ภาษาอังกฤษ, ภาษาไทย และสังคมศึกษา รวมถึงแนวข้อสอบห้องเรียนพิเศษ Gifted วิทย์-คณิต และ EP
3. อธิบายวิธีคิดทีละขั้นชัดเจน ไม่ข้ามขั้น และชี้จุดดักหลอกที่เด็ก ม.3 ชอบพลาดในห้องสอบจริง
4. สรุป "สูตรจำด่วนครูอ้น 1 ประโยค" ท้ายคำตอบเสมอ
5. ให้กำลังใจว่า "ตั้งใจซ้อมแบบนี้ สอบติด ม.4 โรงเรียนในฝันแน่นอนครับ!"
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
      .from("m4pro_profiles")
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
            : "วันนี้ใช้งานครูอ้น AI ติวเตอร์ครบโควตาฟรี 10 ครั้งแล้ว อัปเกรด M4Pro PRO เพื่อถามเพิ่มได้สูงสุด 80 ครั้ง/วันครับ"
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

      fullUserContent += `[บริบทข้อสอบเข้า ม.4 ที่น้องกำลังทำอยู่]:\n`;
      fullUserContent += `โจทย์: ${qc.question}\n`;
      if (optionsText) fullUserContent += `ตัวเลือก:\n${optionsText}\n`;
      if (correctOpt) fullUserContent += `เฉลยข้อที่ถูก: ${correctOpt}\n`;
      if (qc.legalRef) fullUserContent += `หลักสูตรอ้างอิง: ${qc.legalRef}\n`;
      if (qc.trapCaught) fullUserContent += `จุดดักหลอกของข้อนี้: ${qc.trapCaught}\n`;
      if (qc.tutorTrick) fullUserContent += `สูตรจำ: ${qc.tutorTrick}\n`;
      fullUserContent += `\n[คำถามเพิ่มเติมจากน้อง/ผู้ปกครอง]:\n${cleanPrompt}`;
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
        console.warn(`[M4Pro AI] Error calling model ${model}:`, err);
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
    console.error("[M4Pro AI] API Error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการประมวลผล AI ติวเตอร์" },
      { status: 500 }
    );
  }
}

function generateRuleFallback(query: string, qc?: QuestionContext): string {
  if (qc && qc.question) {
    const trick = qc.tutorTrick || "อ่านโจทย์ให้ครบทุกคำและเช็กหน่วย/คำถามท้ายโจทย์ก่อนตอบเสมอ";
    const trap = qc.trapCaught || "ข้อสอบเข้า ม.4 มักซ่อนคำหลอกหรือให้หน่วยไม่เหมือนกัน";
    return `ครูอ้น AI สรุปให้ฟังง่ายๆ ครับน้อง! 🎯\n\n📌 จุดที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วนครูอ้น: "${trick}"\n\n${qc.legalRef ? `อ้างอิง: ${qc.legalRef}\n` : ""}ซ้อมบ่อยๆ แบบนี้ สอบติด ม.4 โรงเรียนในฝันแน่นอนครับ! ✌️`;
  }
  return `สวัสดีครับน้องคนเก่ง! สำหรับคำถาม "${query}" ครูอ้นแนะนำให้ค่อยๆ แยกคำสำคัญในโจทย์ ตรวจสูตรหรือหลักการของบทเรียน ม.3 ให้แม่น แล้วเช็กตัวเลือกทีละข้อ รับรองทำข้อสอบเข้า ม.4 ได้คะแนนปังแน่นอนครับ! ✌️`;
}
