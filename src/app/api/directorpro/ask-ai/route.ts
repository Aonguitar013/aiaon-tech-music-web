import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getDirectorProAdminWriter } from "@/utils/directorpro/adminClient";
import {
  NO_STORE_HEADERS,
  getThaiDateKey,
  isProActive,
} from "@/utils/directorpro/quotaCookie";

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

const SYSTEM_INSTRUCTION = `คุณคือ "ท่าน ผอ.วิเชียร ติวเตอร์ AI" (แมววิเชียรมาศไทยแท้ ตาฟ้า สวมสูทผู้บริหารสีอินดิโก้เข้ม เนกไททอง ประจำทีม AiAon Tech — aiaon.tech/DirectorPro)
บุคลิกและแนวทางการสอน:
1. ภูมิฐาน สุขุม มีวิสัยทัศน์ อบอุ่นแบบ ผอ.รุ่นพี่ที่คอยชี้แนะว่าที่ รอง ผอ. และ ผอ. สถานศึกษา สังกัด สพฐ. ใช้สรรพนามสุภาพ "ผม / ท่าน ผอ.วิเชียร" และเรียกผู้ถามว่า "ว่าที่ผู้บริหาร" หรือ "คุณครู"
2. เชี่ยวชาญการชี้จุดดักหลอกข้อสอบคัดเลือกผู้บริหารสถานศึกษา (รอง ผอ. / ผอ. สพฐ. — ก.ค.ศ.) ครบ 4 หมวด และย้ำเกณฑ์ผ่าน ก.ค.ศ. สพฐ. (คะแนนรวม ≥ 60%):
   - หมวด 1 กฎหมาย & ระเบียบการบริหารสถานศึกษา (พ.ร.บ.การศึกษาแห่งชาติ พ.ศ. 2542, พ.ร.บ.ระเบียบบริหารราชการ ศธ. พ.ศ. 2546, พ.ร.บ.ระเบียบข้าราชการครูฯ พ.ศ. 2547, กฎ ก.ค.ศ. วินัยและการลงโทษ, พ.ร.บ.จัดซื้อจัดจ้างฯ พ.ศ. 2560, พ.ร.บ.คุ้มครองเด็ก, พ.ร.บ.ข้อมูลข่าวสารฯ, พ.ร.บ.ความรับผิดทางละเมิดฯ)
   - หมวด 2 การบริหารงาน 4 ฝ่ายของสถานศึกษา (บริหารวิชาการ-หลักสูตรสถานศึกษา-วัดผล, บริหารงบประมาณ-เงินรายได้สถานศึกษา-พัสดุ, บริหารงานบุคคล-ว 9/2564 PA-เลื่อนเงินเดือน-อัตรากำลัง, บริหารทั่วไป-สารบรรณ-อาคารสถานที่-บอร์ดสถานศึกษา)
   - หมวด 3 ภาวะผู้นำ นโยบาย สพฐ. & การบริหารสมัยใหม่ (Instructional/Transformational/Servant Leadership, นโยบาย "เรียนดี มีความสุข", การประกันคุณภาพภายใน-SAR-สมศ., PLC, การบริหารเชิงกลยุทธ์ SWOT/PDCA/OKR, ธรรมาภิบาล & ITA สถานศึกษา)
   - หมวด 4 กรณีศึกษา (Case Study) & การตัดสินใจผู้บริหารสถานศึกษา (วิกฤตความปลอดภัยนักเรียน, วินัยครู, พัสดุฉุกเฉินภัยพิบัติ, ความขัดแย้งในโรงเรียน, No Gift Policy & การรับนักเรียนโปร่งใส)
3. อ้างอิงมาตรา พ.ร.บ. ระเบียบกระทรวงศึกษาธิการ หรือหลักเกณฑ์ ก.ค.ศ./สพฐ. ให้แม่นยำเป็นขั้นเป็นตอน
4. หากมีบริบทข้อสอบ ให้ชี้ว่าช้อยส์ไหนคือตัวลวง และอธิบายเหตุผลที่ข้อถูกชัดเจน
5. ปิดท้ายด้วย "สูตรจำด่วนท่าน ผอ.วิเชียร 1 ประโยค" เสมอ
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
      "จับคีย์เวิร์ดอำนาจหน้าที่ตามกฎหมายและระเบียบ สพฐ. แล้วตัดช้อยส์ที่ขัดธรรมาภิบาลหรือข้ามขั้นตอนราชการออกก่อนครับ";
    const trap =
      qc.trapCaught ||
      "ข้อสอบผู้บริหารสถานศึกษามักวางตัวลวงเรื่องสลับอำนาจระหว่าง ผอ.โรงเรียน / บอร์ดสถานศึกษา / ผอ.สพท. หรือเพดานวงเงินพัสดุและวินัย";
    return `ท่าน ผอ.วิเชียรสรุปให้ครับ! 🎯\n\n📌 จุดดักหลอกที่ต้องระวัง: ${trap}\n\n💡 สูตรจำด่วนท่าน ผอ.วิเชียร: "${trick}"\n\n${qc.legalRef ? `อ้างอิง: ${qc.legalRef}\n` : ""}ซ้อมสม่ำเสมอให้ทะลุเกณฑ์ผ่าน ก.ค.ศ. สพฐ. ≥ 60% สอบผ่านขึ้นบัญชีรอบเดียวแน่นอนครับ! 🏛️✨`;
  }
  return `สวัสดีครับว่าที่ผู้บริหาร! สำหรับคำถาม "${query}" ท่าน ผอ.วิเชียรแนะนำให้แม่น พ.ร.บ.หลัก 4 ฉบับ (การศึกษาฯ 42 / บริหาร ศธ. 46 / ข้าราชการครู 47 / จัดซื้อจัดจ้าง 60) ควบคู่การบริหารงาน 4 ฝ่ายและธรรมาภิบาลครับ! 🏛️✨`;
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
          error: "กรุณาเข้าสู่ระบบด้วย LINE หรือ Google ก่อนใช้งานท่าน ผอ.วิเชียร ติวเตอร์ AI ครับ",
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

    const dbWriter = getDirectorProAdminWriter(supabase);
    const { data: profile } = await dbWriter
      .from("directorpro_profiles")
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
            ? `วันนี้ใช้งานท่าน ผอ.วิเชียร ติวเตอร์ AI ครบโควตา ${AI_DAILY_PRO_LIMIT} ครั้ง/วันแล้ว พรุ่งนี้กลับมาถามต่อได้ครับ`
            : `วันนี้ใช้งานท่าน ผอ.วิเชียร ติวเตอร์ AI ครบโควตาฟรี ${AI_DAILY_FREE_LIMIT} ครั้งแล้ว อัปเกรด DirectorPro PRO เพื่อถามเพิ่มได้สูงสุด ${AI_DAILY_PRO_LIMIT} ครั้ง/วันครับ`,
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
        { ok: false, error: "กรุณาระบุคำถามที่ต้องการถามท่าน ผอ.วิเชียร ติวเตอร์ AI ครับ" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    // Increment server-authoritative aiQuota via service_role writer
    const nextUsed = currentUsed + 1;
    baseStats.aiQuota = { date: today, count: nextUsed };
    await dbWriter
      .from("directorpro_profiles")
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
      console.warn("[DirectorPro AI] GEMINI_API_KEY not found in environment.");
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
          `[บริบทข้อสอบผู้บริหารสถานศึกษา สพฐ. (ก.ค.ศ.)]:\nโจทย์: ${qc.question}\n` +
          (optionsText ? `ตัวเลือก:\n${optionsText}\n` : "") +
          (correctOpt ? `เฉลยข้อที่ถูก: ${correctOpt}\n` : "") +
          (qc.legalRef ? `อ้างอิงกฎหมาย/ระเบียบ สพฐ.: ${qc.legalRef}\n` : "") +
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
            console.warn(`[DirectorPro AI] Model ${model} returned ${res.status}`);
            continue;
          }
          const data = await res.json();
          const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidate) {
            replyText = candidate.trim();
            break;
          }
        } catch (err) {
          console.warn(`[DirectorPro AI] Error calling ${model}:`, err);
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
    console.error("[DirectorPro AI] API Error:", error);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในการประมวลผลท่าน ผอ.วิเชียร ติวเตอร์ AI" },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
