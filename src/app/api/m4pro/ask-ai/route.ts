import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getM4ProAdminWriter } from "@/utils/m4pro/adminClient";
import { getThaiDateKey, isProActive } from "@/utils/m4pro/quotaCookie";

export const runtime = "nodejs";

const AI_BURST_WINDOW_MS = 60_000;
const AI_BURST_MAX_PER_MIN = 8;
const AI_DAILY_FREE_LIMIT = 3;
const AI_DAILY_PRO_LIMIT = 30;

// Keep short-window burst protection in RAM; daily quota is persisted in Supabase stats_json.aiQuota
const aiBurstMap = new Map<string, number[]>();

function checkAiBurstRateLimit(
  userId: string
): { allowed: boolean; retryAfterSec?: number } {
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

function readPersistedAiQuota(
  statsJson: unknown,
  today: string
): { date: string; count: number } {
  if (!statsJson || typeof statsJson !== "object") {
    return { date: today, count: 0 };
  }
  const raw = (statsJson as Record<string, unknown>).aiQuota;
  if (!raw || typeof raw !== "object") return { date: today, count: 0 };
  const rec = raw as Record<string, unknown>;
  if (rec.date !== today) return { date: today, count: 0 };
  return {
    date: today,
    count: Math.max(0, Math.floor(Number(rec.count) || 0)),
  };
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

    const burst = checkAiBurstRateLimit(user.id);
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
            "Cache-Control": "no-store",
            ...(burst.retryAfterSec
              ? { "Retry-After": String(burst.retryAfterSec) }
              : {}),
          },
        }
      );
    }

    const { data: profile } = await supabase
      .from("m4pro_profiles")
      .select("is_pro, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{ is_pro: boolean; stats_json?: unknown }>();
    const isPro = isProActive(profile);
    const today = getThaiDateKey();
    const dailyLimit = isPro ? AI_DAILY_PRO_LIMIT : AI_DAILY_FREE_LIMIT;
    const currentDaily = readPersistedAiQuota(profile?.stats_json, today);

    if (currentDaily.count >= dailyLimit) {
      const msg = isPro
        ? `วันนี้ใช้งานครูอ้น AI ติวเตอร์ครบโควตา PRO ${AI_DAILY_PRO_LIMIT} ครั้งแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ`
        : `วันนี้ใช้งานครูอ้น AI ติวเตอร์ครบโควตาฟรี ${AI_DAILY_FREE_LIMIT} ครั้งแล้ว อัปเกรด M4Pro PRO เพื่อถามเพิ่มได้สูงสุด ${AI_DAILY_PRO_LIMIT} ครั้ง/วันครับ`;
      return NextResponse.json(
        {
          ok: false,
          code: "AI_QUOTA_EXCEEDED",
          error: msg,
          aiQuota: { used: currentDaily.count, limit: dailyLimit, remaining: 0 },
        },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Persist incremented daily AI usage to Supabase stats_json.aiQuota (survives serverless cold starts)
    const nextAiCount = currentDaily.count + 1;
    const baseStats: Record<string, unknown> =
      profile?.stats_json && typeof profile.stats_json === "object"
        ? { ...(profile.stats_json as Record<string, unknown>) }
        : { answered: 0, correct: 0, streak: 1 };
    const nextStats = {
      ...baseStats,
      aiQuota: { date: today, count: nextAiCount },
    };
    const dbWriter = getM4ProAdminWriter(supabase);
    if (profile) {
      await dbWriter
        .from("m4pro_profiles")
        .update({ stats_json: nextStats, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);
    } else {
      await dbWriter.from("m4pro_profiles").upsert(
        {
          user_id: user.id,
          display_name:
            (user.user_metadata?.full_name as string | undefined) || "นักเรียนเตรียมสอบ ม.4",
          daily_quota_date: today,
          daily_quota_left: 15,
          stats_json: nextStats,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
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
      {
        reply: replyText,
        success: true,
        aiQuota: {
          used: nextAiCount,
          limit: dailyLimit,
          remaining: Math.max(0, dailyLimit - nextAiCount),
        },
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
