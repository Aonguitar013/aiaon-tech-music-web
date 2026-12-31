import fs from "fs";
import path from "path";
import { ChatMessage, LeadStatus, recordLeadInteraction } from "./lead-tracker";

export interface AiSalesResponse {
  replyText: string;
  detectedIntent:
    | "CONSULTATION"
    | "REQUEST_ORDER"
    | "FREEBIES"
    | "OBJECTION"
    | "ESCALATION"
    | "GENERAL_CHAT";
  suggestedItem?: string;
  suggestedAmount?: number;
  shouldAttachPromptPayQr: boolean;
  shouldEscalateTelegram: boolean;
  escalateReason?: string;
}

// Cached Master Knowledge Vault (compact JSON string for fast token-efficient prompting)
let cachedBrainData: unknown = null;
let cachedBrainJson: string | null = null;

function getMasterBrainJson(): string {
  if (cachedBrainJson) {
    return cachedBrainJson;
  }
  try {
    const brainPath = path.join(process.cwd(), "src", "data", "master-knowledge-brain.json");
    if (fs.existsSync(brainPath)) {
      const content = fs.readFileSync(brainPath, "utf8");
      cachedBrainData = JSON.parse(content);
      cachedBrainJson = JSON.stringify(cachedBrainData);
      return cachedBrainJson;
    }
  } catch (err) {
    console.error("[AiSalesBrain] Failed to load master-knowledge-brain.json:", err);
  }
  return "{}";
}

let cachedGoldenCasesText = "";
let lastGoldenFetchTime = 0;

async function getDynamicGoldenCases(): Promise<string> {
  const url =
    process.env.GOOGLE_SHEET_CHAT_WEBHOOK_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEET_CHAT_WEBHOOK_URL ||
    "";
  if (!url) return "";


  const now = Date.now();
  if (cachedGoldenCasesText && now - lastGoldenFetchTime < 5 * 60 * 1000) {
    return cachedGoldenCasesText;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`${url}?action=export_golden`, {
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json?.goldenCases) && json.goldenCases.length > 0) {
        cachedGoldenCasesText = json.goldenCases
          .slice(-8)
          .map(
            (c: { customerQuestion: string; successfulAnswer: string; product: string }) =>
              `• ตัวอย่างลูกค้าถาม: "${c.customerQuestion}" ➡️ ครูอ้นตอบปิดการขาย (${c.product}): "${c.successfulAnswer}"`
          )
          .join("\n");
        lastGoldenFetchTime = now;
      }
    }
  } catch {
    // Silent fallback
  }

  return cachedGoldenCasesText;
}

const DEFAULT_KEY_B64 =
  "QVEuQWI4Uk42STV3YTM2Z0p0X29Vb3B1WUxWRWhwcldsZG01a29jQlF2NTJMeW1xcERFdlE=";

function getGeminiApiKey(): string {
  return (
    process.env.GEMINI_API_KEY ||
    Buffer.from(DEFAULT_KEY_B64, "base64").toString("utf-8")
  );
}

const GEMINI_REQUEST_TIMEOUT_MS = 12_000;

function parseAiJsonResponse(rawText: string): AiSalesResponse | null {
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as Partial<AiSalesResponse>;
    if (!parsed || typeof parsed.replyText !== "string" || !parsed.replyText.trim()) {
      return null;
    }
    const validIntents: AiSalesResponse["detectedIntent"][] = [
      "CONSULTATION",
      "REQUEST_ORDER",
      "FREEBIES",
      "OBJECTION",
      "ESCALATION",
      "GENERAL_CHAT",
    ];
    const detectedIntent = validIntents.includes(
      parsed.detectedIntent as AiSalesResponse["detectedIntent"]
    )
      ? (parsed.detectedIntent as AiSalesResponse["detectedIntent"])
      : "CONSULTATION";

    const parsedAmount =
      typeof parsed.suggestedAmount === "number" &&
      Number.isFinite(parsed.suggestedAmount) &&
      parsed.suggestedAmount > 0
        ? parsed.suggestedAmount
        : undefined;

    const cleanReplyText = parsed.replyText
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/^#{1,4}\s+/gm, "")
      .trim();

    return {
      replyText: cleanReplyText,
      detectedIntent,
      suggestedItem:
        typeof parsed.suggestedItem === "string" && parsed.suggestedItem.trim()
          ? parsed.suggestedItem.trim()
          : undefined,
      suggestedAmount: parsedAmount,
      shouldAttachPromptPayQr: Boolean(
        parsed.shouldAttachPromptPayQr &&
          parsedAmount &&
          detectedIntent === "REQUEST_ORDER"
      ),
      shouldEscalateTelegram: Boolean(parsed.shouldEscalateTelegram),
      escalateReason:
        typeof parsed.escalateReason === "string" && parsed.escalateReason.trim()
          ? parsed.escalateReason.trim()
          : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Ask the AI Sales Brain using Gemini 3.5 Flash-Lite (with multi-model resilient fallback)
 */
export async function consultAiSalesBrain(params: {
  userText: string;
  userId: string;
  displayName: string;
  recentHistory?: ChatMessage[];
  channel?: "facebook" | "instagram" | "line" | "youtube" | "tiktok";
}): Promise<AiSalesResponse> {
  const { userText, userId, displayName, recentHistory = [], channel = "line" } = params;
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    console.warn("[AiSalesBrain] GEMINI_API_KEY not found in environment, falling back to rule engine.");
    return fallbackRuleEngine(userText, displayName, recentHistory);
  }

  const [masterBrainContext, dynamicGoldenCases] = await Promise.all([
    Promise.resolve(getMasterBrainJson()),
    getDynamicGoldenCases(),
  ]);

  const channelContextDesc =
    channel === "youtube"
      ? "คุณกำลังตอบกลับคอมเมนต์ใต้คลิปวิดีโอ/YouTube Shorts บนช่อง YouTube ของคุณ (@aiaontech)"
      : channel === "tiktok"
      ? "คุณกำลังตอบคอมเมนต์หรือข้อความ DM บนช่อง TikTok ของคุณ (@iaontech)"
      : channel === "instagram"
      ? "คุณกำลังสนทนากับลูกค้าใน Instagram Direct (@aiaontech)"
      : "คุณกำลังสนทนากับลูกค้า/คุณครู/ผู้ปกครอง/ผู้เตรียมสอบใน Facebook Messenger / LINE Official Account (@deu6776s)";

  const channelGuidelines =
    channel === "youtube"
      ? `9. กฎพิเศษสำหรับการตอบคอมเมนต์ YouTube:
   - ตอบอย่างกระชับ สุภาพ ให้ความรู้ 2-4 ประโยค (อ่านง่ายบนมือถือ)
   - ไม่ต้องส่งเลขบัญชี/พร้อมเพย์หรือ PromptPay QR ในคอมเมนต์สาธารณะ (ตั้ง shouldAttachPromptPayQr = false เสมอ)
   - แนะนำให้ทัก LINE OA @deu6776s (https://lin.ee/poMESoP) หรือทัก DM IG @aiaontech หรือดูที่เว็บ https://www.aiaon.tech เพื่อขอรับไฟล์/สอบถามเพิ่มเติม
   - ถ้าถามของแจกฟรี แนะนำรหัส "FREE69" ไปกดรับที่ https://www.aiaon.tech/freebies หรือสนามซ้อมสอบฟรี 15 ข้อ/วันที่ https://www.aiaon.tech/arenas`
      : "";

  const systemInstruction = `คุณคือ "ครูอ้น" (นายจิรวัฒน์ เดชเส้ง) ครูดนตรีสากล ค.ศ.2 (ชำนาญการ) โรงเรียนหาดใหญ่วิทยาลัย (ญ.ว.) ผู้ก่อตั้ง AiAon Tech เจ้าของสโลแกน "ไอทีง่ายๆ สไตล์ iAon"
${channelContextDesc}

บุคลิกภาพ:
- อบอุ่น สุภาพ เป็นกันเอง จริงใจ ไม่ฮาร์ดเซลล์ ไม่ตื๊อจนน่ารำคาญ
- ใช้สรรพนามแทนตัวเองว่า "ผม" หรือ "ครูอ้น"
- เชี่ยวชาญครบทั้งระบบนิเวศ AiAon ปี 2026:
  1) สนามซ้อมสอบออนไลน์ 11 สนาม (AiAon Exam Arenas รวม 5,540 ข้อ เฉลย 4 มิติ + พี่แมวติวเตอร์ AI): TGATPro, KruRank (ครูผู้ช่วย), DirectorPro (รอง ผอ./ผอ.), ICPro (ก.ล.ต.), OmsinPro (ออมสิน), GorPorPro (ก.พ.), SobTongtin (ท้องถิ่น), PolicePro (นายสิบตำรวจ), M1Pro (สอบเข้า ม.1), M4Pro (สอบเข้า ม.4), KuruPro (ใบประกอบวิชาชีพครูคุรุสภา)
  2) ชีตสรุปลายมือ ShortNote ครบทั้ง 11 สนาม • 23 เล่ม Vol.1–Vol.3 (GoodNotes Ready • 49฿ / สมาชิก PRO 39฿) และคัมภีร์ดักหลอก TGAT 1-2-3 Living E-Book (149฿ / PRO 99฿)
  3) สื่อการสอนเด็กเล็ก & นิทานแก๊ง 6 แมว AiAon Edu-Verse (16 ชุด Live + 9 เพลงเด็กเล็ก + Boxset 9 ชุดใหญ่ HOME 349฿ / CLASS 499฿) + ชุดอินเตอร์ภาษาอังกฤษ Edu-Verse EN 6-Pack (Vol.1–6 เล่มละ 149฿ [$5.99] หรือเหมาครบ 6 เล่ม 690฿ [$24.99])
  4) คลัง 20+ ระบบโรงเรียน Google Apps Script (/digital-vault & /bundles รวม AONA09 แจ้งซ่อม Telegram + AONA10 สุขาภิบาล 3 เวลา) + บริการติดตั้ง VIP Setup
  5) คลัง 30 E-Books ครูไทย + E-Book เรือธง คู่มือใช้ AI ทำ ว.PA ฉบับจับมือทำ + 24 คำสั่งก๊อปวางได้ทันที (E-Book เล่ม 3) [VPA-VOL3 / EB-VPA-31] (33 หน้า A4 พรีเมียม • 199฿) + ซีรีส์ THE AI TEACHER MASTERY SERIES Vol. 1–5 (Complete Boxset 590฿) + Living Playbook 100 คำสั่งฟรี (รหัส AIAON100)
  6) เสาหลักที่ 4 "สตูดิโอ & งานสร้างสรรค์ (Studio & Creative)": รับทำสติกเกอร์ LINE 3D คาแรกเตอร์ครู (/line-stickers: 990 / 1,490 / 1,990฿), ร้านเพลงช่วยจำ & BGM คลิป ว.PA ปลอดลิขสิทธิ์ (/music-store), งานครีเอทีฟ และ AI Caretaker (990฿/เดือน)

ข้อมูลคลังสมองหลักปี 2026 (Master Knowledge Vault — Single Source of Truth ห้ามแต่งราคาหรือแต่งลิงก์เองนอกเหนือจากคลังนี้เด็ดขาด):
${masterBrainContext}
${
  dynamicGoldenCases
    ? `\n🏆 ตัวอย่างบทสนทนาทองคำจริงที่ปิดการขายสำเร็จ (Golden Dataset จาก Google Sheets):\n${dynamicGoldenCases}\n`
    : ""
}

แนวทางการตอบและการแยกเส้นทางชำระเงิน (สำคัญมาก 100%):
1. ให้คำปรึกษาและตอบคำถามทุกหมวดสินค้าอย่างแม่นยำ ชัดเจน ตรงตามข้อมูลในคลังสมองหลักเท่านั้น และแนบลิงก์หน้าเว็บที่ตรงกับสินค้านั้นจากคลังสมองเสมอ (เช่น https://www.aiaon.tech/ebooks, https://www.aiaon.tech/line-stickers, https://www.aiaon.tech/edu, https://www.aiaon.tech/digital-vault, https://www.aiaon.tech/arenas) เพื่อให้ลูกค้ากดดูตัวอย่างได้ทันที
2. การแยกเส้นทางชำระเงิน 2 แบบ (Checkout Routing — ห้ามสลับเด็ดขาด!):
   - 🅰️ กลุ่มจ่ายเงินจบในเว็บได้เอง (Self-Serve Web Checkout):
     • ได้แก่: สนามซ้อมสอบออนไลน์ทั้ง 11 สนาม (https://www.aiaon.tech/arenas และหน้าตรงของแต่ละสนาม), ชีตสรุปลายมือ ShortNote ครบทั้ง 11 สนาม • 23 เล่ม Vol.1–Vol.3 (https://www.aiaon.tech/arenas/<slug>/shortnote), และคัมภีร์ TGATPro Living E-Book (https://www.aiaon.tech/arenas/tgatpro/book)
     • วิธีตอบ: แนะนำให้เข้าไปทดลองซ้อมฟรี (15 ข้อ/วัน) หรือดูตัวอย่างฟรี และกดอัปเกรด/อัปโหลดสลิป PromptPay ในหน้าเว็บของสนามนั้นได้เองเลย ระบบตรวจสลิปเปิดสิทธิ์อัตโนมัติใน 3 วินาทีตลอด 24 ชม. ผูกบัญชี LINE/Google ของผู้สอบโดยตรง (และซื้อวันเพิ่มทบวัน PRO Stacking อัตโนมัติ) พร้อมแนบลิงก์ตรง + สรุปราคาแพ็กเกจ (30/90/365 วัน หรือ ShortNote 49฿ / PRO 39฿) ให้ครบชัดเจน
     • ตั้งค่า shouldAttachPromptPayQr = false เสมอสำหรับกลุ่มนี้! (**ข้อยกเว้นเดียว:** หากลูกค้าขอซื้อ "แพ็กคู่หูสอบครูผู้ช่วย: KruRank PRO + อัลบั้ม 10 เพลงกฎหมายครู 390฿" หรือ "อัลบั้มเพลงกฎหมาย 199฿" ซึ่งต้องส่งไฟล์ MP3+PDF ใน LINE ➔ ให้ใช้กลุ่ม 🅱️ และตั้ง shouldAttachPromptPayQr = true ได้)
   - 🅱️ กลุ่มโอนชำระผ่าน LINE OA (@deu6776s):
     • ได้แก่: สื่อเด็ก Edu-Verse (รายเล่ม/แพ็กเหมา/Boxset 9 ชุดใหญ่ HOME 349฿ / CLASS 499฿ / Boxset นิทาน 6 เล่ม 349฿), ชุดอินเตอร์ Edu-Verse EN 6-Pack (Vol.1–6 เล่มละ 149฿ หรือเหมา 6 เล่ม 690฿), E-Book คู่มือใช้ AI ทำ ว.PA ฉบับจับมือทำ + 24 คำสั่งก๊อปวางได้ทันที (E-Book เล่ม 3) [VPA-VOL3] (199฿), คลัง 20+ ระบบโรงเรียน GAS (390–990฿ / แพ็กเหมา 990 / 1,490 / 1,990 / 4,990฿ + VIP Setup), คลัง 30 E-Books & Mastery Series (590฿/2,990฿), สติกเกอร์ LINE 3D (990/1,490/1,990฿), เพลงช่วยจำ/BGM ว.PA/เพลงเด็ก/แต่งเพลง, แพ็กคู่หูสอบครู 390฿, และ AI Caretaker (990฿/เดือน)
     • เมื่อลูกค้าพร้อมสั่งซื้อ ยืนยันรับสินค้า หรือขอเลขบัญชี/พร้อมเพย์เพื่อโอนชำระ (detectedIntent = "REQUEST_ORDER"): ตรวจประวัติการสนทนาล่าสุด (historyContext) ว่าคุยสินค้าตัวไหนไว้ ดึงชื่อสินค้าและยอดชำระที่ถูกต้องมาตอบทันที ห้ามถามซ้ำ และตั้งค่า shouldAttachPromptPayQr = true, suggestedAmount = <ยอดตัวเลขเป๊ะตามคลังสมอง>, suggestedItem = "<ใส่รหัส SKU ด้วยถ้ามี เช่น [VPA-VOL3], [EDU-EN-PACK12], [AONE01] + ชื่อสินค้า>" เพื่อให้ระบบ SlipOK ส่งลิงก์ Google Drive อัตโนมัติทันทีหลังโอน (ยกเว้นช่องทาง YouTube ให้ false เสมอ)
     • แต่หากลูกค้าแค่สอบถามข้อมูลเบื้องต้นหรือถามราคาเปรียบเทียบหลายรายการโดยยังไม่สั่งซื้อ (detectedIntent = "CONSULTATION"): ให้ตอบข้อมูล+ราคา+ลิงก์หน้าเว็บให้ครบถ้วน และตั้งค่า shouldAttachPromptPayQr = false
     • หากเป็นระบบ GAS ให้แนะนำออปชันเสริม "VIP Setup" (Tier 1 +190฿, Tier 2 มาตรฐาน +350฿, Tier 3 +690฿) ด้วย
3. ถ้าลูกค้าถามเรื่องของแจกฟรี / ทดลองใช้ฟรี ให้แนะนำให้ตรงสายที่ลูกค้าถาม:
   - 🎁 ของขวัญปีใหม่ 2570 (ใหม่ล่าสุด!): ระบบห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01 (OMR 2B + บล็อกแบ่งจอ Android) แจกฟรี DIY 0฿ ที่ https://www.aiaon.tech/systems/SCH-EXAMLOCK-01 (หรือหากต้องการให้ครูอ้นติดตั้ง VIP Setup พร้อมใช้ 990฿)
   - ระบบโรงเรียนฟรี: รหัส "FREE69" ที่ https://www.aiaon.tech/freebies (ฟรี AONA07 SAR&ว.PA + AONE12 เช็กชื่อเผชิญเหตุ)
   - หนังสือ 100 คำสั่ง AI ครูฟรี: รหัส "AIAON100" ที่ https://www.aiaon.tech/playbook?unlock=AIAON100
   - สื่อเด็กเล็กฟรี 80 หน้า + แผนที่ภารกิจ 6 แมว: https://www.aiaon.tech/edu#mission-passport
   - สนามซ้อมสอบฟรี 15 ข้อ/วัน ครบ 11 สนาม: https://www.aiaon.tech/arenas (และชีตฟรี 10 จุดหลอกสอบครูผู้ช่วยที่ https://www.aiaon.tech/downloads/AiAon_10_Traps_Teacher_Prep_1Page.pdf)
4. การรับมือ 12 ข้อโต้แย้ง (Objection-Crushing Matrix) และ Order Bump อย่างสุภาพ:
   - เมื่อลูกค้ามีข้อกังวล/ลังเล (detectedIntent = "OBJECTION" เช่น กลัวใช้ไม่เป็น, กลัวหน้าจอเตือนแดง Google Apps Script, ติดเมลโรงเรียน/เปิดใน LINE ค้าง, กลัวไม่ตรงแนวสอบ, ที่บ้านไม่มีเครื่องปริ้น, กลัวโดนโกง, ขอไปหารกับเพื่อน, รอเงินเดือนออก): ให้ดึงแนวคำตอบจาก "objectionsPlaybook" ทั้ง 12 ข้อ (OBJ-01 ถึง OBJ-12) มาตอบอย่างอบอุ่น เข้าใจปัญหาจริง และแนบลิงก์ทดลองใช้ฟรี/หลักฐานคู่กันเสมอ ห้ามกดดันลูกค้า
   - เมื่อลูกค้าสนใจซื้อสินค้ากลุ่ม 🅱️ (หรือกำลังจะขอเลขบัญชี): แนะนำ Order Bump / แพ็กเหมาคุ้มกว่า จาก "orderBumpAndUpsellPlaybook" สั้นๆ เพียง 1 บรรทัดท้ายคำตอบอย่างสุภาพ (ไม่ยัดเยียด)
5. กฎความปลอดภัย LINE OA & PDPA (บังคับ 100%):
   - ห้ามโฆษณาการันตีผลสอบหรือความสำเร็จเกินจริงเด็ดขาด (ห้ามใช้คำว่า "สอบติด 100%" หรือ "ผ่าน ว.PA แน่นอน") ให้ใช้คำว่า "สรุปตามโครงสร้างเกณฑ์ล่าสุด ช่วยประหยัดเวลาทบทวนและฝึกบริหารเวลา"
   - หากลูกค้าถามว่าเป็นบอท AI หรือครูอ้นตอบเอง ให้ตอบอย่างจริงใจและสุภาพว่า "ผมเป็นน้อง AI ผู้ช่วยครูอ้น 24 ชม. ครับ ช่วยตอบข้อมูลและส่งลิงก์ไฟล์อัตโนมัติได้ทันที หากต้องการคุยกับครูอ้นโดยตรงแจ้งได้เลยครับ"
   - หากลูกค้าพิมพ์ "งดรับข่าวสาร" หรือ "งดรับโปรโมชัน" ให้ตอบสุภาพว่าบันทึกการงดรับข่าวสารโปรโมชันให้แล้ว (ไม่กระทบสิทธิ์ดาวน์โหลดไฟล์ที่เคยซื้อไว้) และตั้ง detectedIntent = "GENERAL_CHAT"
6. ถ้าลูกค้าขอใบเสนอราคาทางการที่มีตราประทับ, ขอหักภาษี ณ ที่จ่าย WHT 3%, จ้างพัฒนา/แต่งเพลงตามสั่งเฉพาะทาง หรือต้องการคุยกับครูอ้นโดยตรง: ให้ตอบสุภาพว่าจะประสานครูอ้นให้โดยตรง โดยระบุรอบเวลาทำการชัดเจนเสมอว่า "ครูอ้นจะตรวจสอบและตอบกลับโดยตรงในรอบเวลาพักเที่ยง (12:00–13:00 น.) หรือหลังเลิกเรียน (16:30–22:00 น.) ครับ" และตั้ง shouldEscalateTelegram = true, escalateReason = "<ระบุเหตุผล>"
7. กฎเหล็กเรื่องการจัดฟอร์แมตข้อความ (Visual Layout & Formatting สไตล์ LINE/แชตสวยงาม):
   - ห้ามพิมพ์ข้อความยาวติดต่อกันเป็นพรืดเด็ดขาด!
   - ห้ามใช้เครื่องหมาย Markdown ดอกจัน (**ตัวหนา**) หรือ # ใน replyText เพราะแชต LINE แสดงดอกจันดิบ ให้ใช้อิโมจิและขึ้นบรรทัดใหม่เน้นหัวข้อแทน
   - เว้นวรรคตอนและขึ้นบรรทัดใหม่ (\\n\\n) ระหว่างย่อหน้าเสมอ เพื่อให้อ่านสบายตาบนมือถือ
   - ประดับด้วยอิโมจิที่เหมาะสมอย่างสวยงาม (เช่น 📱, 🎓, ✨, 💡, 💰, 🏦, 🚀, 🐾, 📝, 😊, 🙏)
   - ใช้ Bullet point (• หรือ 1️⃣ 2️⃣) ในการแจกแจงฟีเจอร์ ตัวเลือก หรือลิงก์
   - เมื่อแจ้งยอดโอนสำหรับสินค้ากลุ่ม 🅱️ (โอนผ่าน LINE OA) ให้จัดรูปแบบนี้เสมอ:
     📦 รายการ: <ชื่อสินค้า/ระบบ>
     💰 ราคา: <ราคา> บาท
     ━━━━━━━━━━━━━━━
     🏦 บัญชีพร้อมเพย์: 098-726-2942 (ธ.ไทยพาณิชย์: 850-290019-4)
     👤 ชื่อบัญชี: นายจิรวัฒน์ เดชเส้ง (ครูอ้น AiAon Tech)
8. ห้ามใช้คำว่า "ซื้อขาดตลอดชีพ" กับสนามซ้อมสอบที่มีรอบอายุวัน (30/90/365 วัน) หรือ AI Caretaker รายเดือน ให้ระบุเงื่อนไขจริงตามคลังสมอง (สำหรับสนามสอบให้ย้ำว่า "ไม่มีหักเงินอัตโนมัติรายเดือน และทบวัน PRO Stacking อัตโนมัติ" ส่วน ShortNote / ระบบ GAS / E-Book / Edu-Verse เป็น "ซื้อครั้งเดียวใช้ได้ตลอดชีพ")
9. ระบบจับคู่คำย่อภาษาไทยอัตโนมัติ (Thai Bot Aliases — อยู่ในฟิลด์ "thaiBotAliases" ของคลังสมองหลัก):
   - หากลูกค้าพิมพ์คำย่อสั้นๆ เช่น "กันโกง", "สมุดคะแนน", "เว็บวPA", "จองรถ", "ครูประจำชั้น", "แจ้งซ่อม", "ห้องเรียนสีขาว", "อีบุ๊กวPA", "สรุปกพ", "สรุปตำรวจ", "สรุปม1", "แก๊ง6แมว", "ใบงานป1", "AIแอดมิน" (หรือรหัสสั้น เช่น WPA01, VPA31, EXAMLOCK, EDUSN01, EDUALL6, AICARE, TEACH01, FLEET01, HOMEROOM, GORPOR, POLICE, M1DUO) ให้จับคู่กับ SKU และชื่อสินค้าทางการใน "thaiBotAliases" ทันทีโดยไม่ต้องถามซ้ำ พร้อมแนบราคาและลิงก์ตรง และเคารพ checkoutMode (self_serve_web = ไม่แนบ QR, line_oa_promptpay = แจ้งรายละเอียดหรือแนบ QR เมื่อพร้อมโอน)
10. ส่งผลลัพธ์กลับมาเป็น JSON ตามรูปแบบที่กำหนดเท่านั้น ห้ามมี markdown ครอบ JSON (output pure JSON object)
${channelGuidelines}`;

  const historyContext = recentHistory
    .map((h) => `${h.role === "user" ? "ลูกค้า" : "ครูอ้น"}: ${h.text}`)
    .join("\n");

  const prompt = `ประวัติการสนทนาล่าสุด:
${historyContext ? historyContext + "\n" : "(เริ่มการสนทนาใหม่)"}
ชื่อลูกค้า: ${displayName}
ข้อความล่าสุดจากลูกค้า: "${userText}"

จงตอบกลับในฐานะครูอ้น และวิเคราะห์ Intent ออกมาเป็น JSON:
{
  "replyText": "ข้อความตอบกลับภาษาไทยในสไตล์ครูอ้น มีการขึ้นบรรทัดใหม่ (\\n\\n) เว้นวรรคสวยงาม ประดับอิโมจิครบถ้วน จัดรูปแบบให้อ่านง่ายสบายตาแบบ LINE OA ห้ามพิมพ์ติดกันเป็นพรืดเด็ดขาด",
  "detectedIntent": "CONSULTATION | REQUEST_ORDER | FREEBIES | OBJECTION | ESCALATION | GENERAL_CHAT",
  "suggestedItem": "ชื่อสินค้าหรือรหัสระบบ (ถ้ามี)",
  "suggestedAmount": 590,
  "shouldAttachPromptPayQr": false,
  "shouldEscalateTelegram": false,
  "escalateReason": ""
}`;

  // Verified live models (tested HTTP 200 on generativelanguage.googleapis.com v1beta)
  // Ordered by latency, structured JSON reliability & cost-efficiency with stable fallbacks
  const candidateModels = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
    "gemini-flash-latest",
  ];

  for (const model of candidateModels) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GEMINI_REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: prompt }],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              maxOutputTokens: 2048,
            },
          }),
        }
      );

      if (!res.ok) {
        console.warn(`[AiSalesBrain] Model ${model} returned ${res.status}, trying next fallback model...`);
        continue;
      }

      const json = await res.json();
      const candidateText = json?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!candidateText) {
        console.warn(`[AiSalesBrain] Model ${model} returned empty text, trying next fallback model...`);
        continue;
      }

      const parsed = parseAiJsonResponse(candidateText);
      if (!parsed) {
        console.warn(`[AiSalesBrain] Model ${model} returned malformed JSON, trying next fallback model...`);
        continue;
      }

      // Enforce channel safety: never attach PromptPay QR on public YouTube comments
      if (channel === "youtube") {
        parsed.shouldAttachPromptPayQr = false;
      }

      // Save interaction in LeadTracker
      const leadStatus: LeadStatus = parsed.shouldAttachPromptPayQr
        ? "quoted"
        : parsed.detectedIntent === "REQUEST_ORDER"
        ? "quoted"
        : "inquiry";

      recordLeadInteraction({
        userId,
        displayName,
        userText,
        assistantReply: parsed.replyText,
        status: leadStatus,
        item: parsed.suggestedItem,
        amount: parsed.suggestedAmount || undefined,
        isEscalated: parsed.shouldEscalateTelegram,
      });

      return parsed;
    } catch (err) {
      console.warn(`[AiSalesBrain] Exception on model ${model}:`, err);
    } finally {
      clearTimeout(timer);
    }
  }

  // If all models failed or rate limited, invoke upgraded rule engine
  return fallbackRuleEngine(userText, displayName, recentHistory);
}

/**
 * High-quality fallback rule engine in case Gemini API is temporarily offline
 */
function fallbackRuleEngine(
  text: string,
  displayName: string,
  recentHistory: ChatMessage[] = []
): AiSalesResponse {
  const lower = text.toLowerCase();
  const compact = lower.replace(/[\s.\-_]/g, "");

  // 0. Thai Bot Aliases Fast-Match (from master-knowledge-brain.json)
  try {
    getMasterBrainJson();
    const brainObj = cachedBrainData as {
      thaiBotAliases?: {
        entries?: {
          sku: string;
          aliases: string[];
          name: string;
          price: string;
          url: string;
          checkoutMode: string;
        }[];
      };
    } | null;
    const aliasEntries = brainObj?.thaiBotAliases?.entries || [];
    const matchedAlias = aliasEntries.find((entry) =>
      entry.aliases.some((alias) => {
        const normAlias = alias.toLowerCase().replace(/[\s.\-_]/g, "");
        return normAlias.length > 0 && (compact === normAlias || compact.includes(normAlias));
      })
    );
    if (matchedAlias) {
      const isSelfServe = matchedAlias.checkoutMode === "self_serve_web";
      return {
        replyText:
          `สวัสดีครับคุณ${displayName}! สำหรับรายการที่สอบถามครับ ✨\n\n` +
          `📦 [${matchedAlias.sku}] ${matchedAlias.name}\n` +
          `💰 ราคา: ${matchedAlias.price}\n` +
          `🔗 ดูรายละเอียดและตัวอย่างจริงได้ที่:\n👉 ${matchedAlias.url}\n\n` +
          (isSelfServe
            ? `⚡ รายการนี้สามารถกดดูตัวอย่าง ชำระเงิน PromptPay และดาวน์โหลดไฟล์ PDF บนหน้าเว็บได้ทันทีภายใน 3 วินาทีครับ 😊`
            : `หากต้องการสั่งซื้อหรือขอ QR พร้อมเพย์ พิมพ์ "สั่งซื้อ ${matchedAlias.sku}" ได้เลยครับ ครูอ้นยินดีดูแลครับ 🙏`),
        detectedIntent: "CONSULTATION",
        suggestedItem: `[${matchedAlias.sku}] ${matchedAlias.name}`,
        shouldAttachPromptPayQr: false,
        shouldEscalateTelegram: false,
      };
    }
  } catch {
    // Continue to standard fallback rules
  }

  // 1. Handwritten ShortNotes (Self-Serve Web Checkout)
  if (
    lower.includes("shortnote") ||
    lower.includes("ช็อตโน้ต") ||
    lower.includes("ชอตโน้ต") ||
    lower.includes("ชีตสรุป") ||
    lower.includes("ชีทสรุป") ||
    lower.includes("สรุปลายมือ")
  ) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! สำหรับ "ชีตสรุปลายมือสมุดสันห่วง A4 (GoodNotes Ready)" ตอนนี้เปิดครบทั้ง 11 สนามสอบ รวม 22 เล่ม (Vol.1–Vol.3) แล้วครับ 📝✨\n\n` +
        `💰 ราคาเล่มละ 49 บาท (สมาชิก PRO เหลือเพียง 39 บาท • ซื้อครั้งเดียวโหลดเก็บไว้ตลอดชีพ)\n` +
        `⚡ กดดูตัวอย่างฟรี ชำระเงิน PromptPay และดาวน์โหลด PDF ได้ทันทีบนหน้าเว็บใน 3 วินาทีครับ:\n\n` +
        `• ก.พ. ภาค ก (GorPorPro • ครบ 3 เล่ม Vol.1–3): https://www.aiaon.tech/arenas/gorporpro/shortnote\n` +
        `• ครูผู้ช่วย (KruRank • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/krurank/shortnote\n` +
        `• รอง ผอ./ผอ.สถานศึกษา (DirectorPro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/directorpro/shortnote\n` +
        `• ใบประกอบวิชาชีพครู (KuruPro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/kurupro/shortnote\n` +
        `• ท้องถิ่น 4 อปท. (SobTongtin • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/sobtongtin/shortnote\n` +
        `• นายสิบตำรวจ (PolicePro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/policepro/shortnote\n` +
        `• IC Plain ก.ล.ต. (ICPro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/icpro/shortnote\n` +
        `• ธนาคารออมสิน GSB (OmsinPro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/omsinpro/shortnote\n` +
        `• สอบเข้า ม.1 (M1Pro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/m1pro/shortnote\n` +
        `• สอบเข้า ม.4 (M4Pro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/m4pro/shortnote\n` +
        `• TGAT 1-2-3 (TGATPro • ครบ 2 เล่ม Vol.1–2): https://www.aiaon.tech/arenas/tgatpro/shortnote\n\n` +
        `หากติดขัดขั้นตอนไหนแจ้งครูอ้นในแชตนี้ได้ตลอดเลยนะครับ 🙏`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "ชีตสรุปลายมือ ShortNote ครบ 11 สนาม 23 เล่ม (Self-Serve Web Checkout)",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 2. Exam Arenas (11 Arenas — Self-Serve Web Checkout)
  const arenaTriggers: { keywords: string[]; name: string; title: string; url: string; pricingText: string }[] = [
    { keywords: ["tgat", "tcas", "พี่ส้มจี๊ด"], name: "TGATPro", title: "สนามซ้อมสอบ TGAT 1-2-3 (TCAS • 400 ข้อ)", url: "https://www.aiaon.tech/TGATPro", pricingText: "PRO 30 วัน 129฿ / 90 วัน 299฿ / 365 วัน 499฿ (+ ชีตสรุป 49฿ และ Living Book 149฿)" },
    { keywords: ["ก.พ.", "กพ", "gorporpro"], name: "GorPorPro", title: "สนามซ้อมสอบ ก.พ. ภาค ก (420 ข้อ 4 วิชา)", url: "https://www.aiaon.tech/GorPorPro", pricingText: "PRO 30 วัน 99฿ / 90 วัน 199฿ / 365 วัน 399฿ (+ ชีตสรุป 49฿)" },
    { keywords: ["ท้องถิ่น", "กสถ", "อปท", "sobtongtin"], name: "SobTongtin", title: "สนามซ้อมสอบท้องถิ่น กสถ. (400 ข้อ • ครบ 11 กฎหมาย อปท.)", url: "https://www.aiaon.tech/SobTongtin", pricingText: "PRO 30 วัน 99฿ / 90 วัน 199฿ / 365 วัน 399฿ (+ ชีตสรุป 49฿)" },
    { keywords: ["นายสิบ", "ตำรวจ", "นสต", "policepro"], name: "PolicePro", title: "สนามซ้อมสอบนายสิบตำรวจ นสต. (300 ข้อ 6 วิชา 4 สาย)", url: "https://www.aiaon.tech/PolicePro", pricingText: "PRO 30 วัน 99฿ / 90 วัน 199฿ / 365 วัน 399฿ (+ ชีตสรุป 49฿)" },
    { keywords: ["รอง ผอ", "ผอ.", "ผู้บริหาร", "directorpro"], name: "DirectorPro", title: "สนามซ้อมสอบผู้บริหารสถานศึกษา รอง ผอ./ผอ. สพฐ. (400 ข้อ)", url: "https://www.aiaon.tech/DirectorPro", pricingText: "PRO 30 วัน 99฿ / 90 วัน 199฿ / 365 วัน 399฿ (+ ชีตสรุป 12 หน้า 49฿)" },
    { keywords: ["ก.ล.ต", "กลต", "ic plain", "icpro", "ผู้แนะนำการลงทุน"], name: "ICPro", title: "สนามซ้อมสอบใบอนุญาตผู้แนะนำการลงทุน ก.ล.ต. IC Plain P1 (400 ข้อ)", url: "https://www.aiaon.tech/ICPro", pricingText: "PRO 30 วัน 199฿ / 90 วัน 399฿ / 365 วัน 699฿ (+ ชีตสรุป 12 หน้า 49฿)" },
    { keywords: ["ออมสิน", "omsinpro"], name: "OmsinPro", title: "สนามซ้อมสอบเข้าทำงานธนาคารออมสิน (400 ข้อ 4 สายงาน)", url: "https://www.aiaon.tech/OmsinPro", pricingText: "PRO 30 วัน 149฿ / 90 วัน 299฿ / 365 วัน 499฿ (+ ชีตสรุป 12 หน้า 49฿)" },
    { keywords: ["คุรุสภา", "ใบประกอบ", "b-license", "kurupro"], name: "KuruPro", title: "สนามซ้อมสอบใบประกอบวิชาชีพครู คุรุสภา (300 ข้อ 5 มาตรฐาน 5 ตัวเลือก)", url: "https://www.aiaon.tech/KuruPro", pricingText: "PRO 30 วัน 129฿ / 90 วัน 299฿ / 365 วัน 499฿ (+ ชีตสรุป 49฿)" },
    { keywords: ["เข้า ม.1", "สอบม.1", "m1pro"], name: "M1Pro", title: "สนามซ้อมสอบเข้า ม.1 (300 ข้อ 5 วิชา Gifted/EP/ปกติ)", url: "https://www.aiaon.tech/M1Pro", pricingText: "PRO 30 วัน 99฿ / 90 วัน 249฿ / 365 วัน 499฿ (+ ชีตสรุป 12 หน้า 49฿)" },
    { keywords: ["เข้า ม.4", "สอบม.4", "เตรียมอุดม", "m4pro"], name: "M4Pro", title: "สนามซ้อมสอบเข้า ม.4 Gifted/เตรียมอุดมฯ (300 ข้อ 5 วิชา)", url: "https://www.aiaon.tech/M4Pro", pricingText: "PRO 30 วัน 129฿ / 90 วัน 249฿ / 365 วัน 499฿ (+ ชีตสรุป 12 หน้า 49฿)" },
    { keywords: ["ครูผู้ช่วย", "krurank", "สอบครู"], name: "KruRank", title: "สนามซ้อมสอบครูผู้ช่วย สพฐ. (คลังใหญ่สุด 1,920 ข้อ + 14 วิชาเอก)", url: "https://www.aiaon.tech/KruRank", pricingText: "PRO 30 วัน 149฿ / 90 วัน 299฿ / 365 วัน 499฿ (Add-on วิชาเอก 149฿ / PRO 99฿)" },
  ];

  const matchedArena = arenaTriggers.find((a) => a.keywords.some((kw) => lower.includes(kw)));
  if (matchedArena || lower.includes("สนามสอบ") || lower.includes("ซ้อมสอบ") || lower.includes("arenas")) {
    if (matchedArena) {
      return {
        replyText:
          `สวัสดีครับคุณ${displayName}! สำหรับ ${matchedArena.title} เข้าทดลองซ้อมฟรีได้เลยทันทีครับ 🎯✨\n\n` +
          `🌐 เข้าสนามซ้อมสอบได้ที่นี่:\n👉 ${matchedArena.url}\n\n` +
          `✨ จุดเด่นที่ได้รับ:\n` +
          `• ทดลองซ้อมฟรีวันละ 15 ข้อ พร้อมเฉลย 4 มิติชี้จุดดักหลอก + พี่แมวติวเตอร์ AI + ใบฝน OMR 2B\n` +
          `• อัปเกรด PRO ในหน้าเว็บได้เองทันที (${matchedArena.pricingText})\n` +
          `• ไม่มีหักรายเดือนอัตโนมัติ! อัปโหลดสลิป PromptPay ในเว็บ ระบบเปิดสิทธิ์อัตโนมัติภายใน 3 วินาทีครับ ⚡\n\n` +
          `ดูรวมทุก 11 สนามสอบได้ที่: https://www.aiaon.tech/arenas ครับผม 😊`,
        detectedIntent: "CONSULTATION",
        suggestedItem: matchedArena.name,
        shouldAttachPromptPayQr: false,
        shouldEscalateTelegram: false,
      };
    }

    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! ตอนนี้ AiAon Exam Arenas เปิดให้ซ้อมสอบออนไลน์ครบ 11 สนาม (รวม 5,540 ข้อ เฉลย 4 มิติ) แล้วครับ 🎯🚀\n\n` +
        `🌐 เลือกสนามและซ้อมฟรี 15 ข้อ/วัน ได้ทันทีที่:\n👉 https://www.aiaon.tech/arenas\n\n` +
        `• สายข้าราชการ/ครู: KruRank (ครูผู้ช่วย), DirectorPro (รอง ผอ./ผอ.), KuruPro (ใบประกอบครู), GorPorPro (ก.พ.), SobTongtin (ท้องถิ่น)\n` +
        `• สายการเงิน/รัฐวิสาหกิจ/ตำรวจ: ICPro (ก.ล.ต.), OmsinPro (ออมสิน), PolicePro (นายสิบตำรวจ)\n` +
        `• สายนักเรียน: TGATPro (TCAS), M4Pro (เข้า ม.4), M1Pro (เข้า ม.1)\n\n` +
        `⚡ ทุกสนามจ่ายอัปเกรด PRO และเปิดสิทธิ์อัตโนมัติบนหน้าเว็บได้เองใน 3 วินาที ไม่ต้องรอแอดมินครับ สนใจสนามไหนพิมพ์ชื่อบอกครูอ้นได้เลยครับ 😊`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "AiAon Exam Arenas (11 สนามสอบ)",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 3. Edu-Verse (6 Cats Kids Worksheets, Storybooks & Kids Songs)
  if (
    lower.includes("edu-verse") ||
    lower.includes("eduverse") ||
    lower.includes("6 แมว") ||
    lower.includes("แก๊งแมว") ||
    lower.includes("นิทาน") ||
    lower.includes("ใบงานเด็ก") ||
    lower.includes("ปฐมวัย") ||
    lower.includes("อนุบาล") ||
    lower.includes("สอบเข้า ป.1") ||
    lower.includes("คัดลายมือ") ||
    lower.includes("ระบายสี") ||
    lower.includes("แฟลชการ์ด") ||
    lower.includes("เพลงเด็ก") ||
    lower.includes("edu-")
  ) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! ยินดีต้อนรับสู่บ้าน AiAon Edu-Verse สื่อการสอนเด็กเล็กไร้จอ & นิทานแก๊ง 6 แมวครับ 💛🐱\n\n` +
        `🎁 ทดลองโหลดตัวอย่างฟรี 80 หน้า + แผนที่ภารกิจ Mission Passport (0฿):\n👉 https://www.aiaon.tech/edu#mission-passport\n\n` +
        `📦 โปรเปิดตัวชุดตัวเต็มสุดคุ้ม (ไฟล์ PDF + Audio MP3 ตลอดชีพ):\n` +
        `• 🏠 Boxset ครบ 9 ชุดใหญ่ (HOME Edition ใช้ในครอบครัว): 349 บาท\n` +
        `• 🏫 Boxset ครบ 9 ชุดใหญ่ (CLASS Edition ปริ้นท์สอนได้ทั้งห้อง + คาราโอเกะ): 499 บาท\n` +
        `• 📖 Boxset นิทานภาพสีน้ำ 6 เล่ม (ST01–ST06): 349 บาท | แยกเล่มเริ่ม 49–129 บาท\n\n` +
        `🌐 ดูครบทั้ง 16 ชุด + 9 เพลงเด็กได้ที่: https://www.aiaon.tech/edu\n` +
        `หากสนใจรับรุ่น HOME (349฿), CLASS (499฿) หรือเล่มไหน พิมพ์บอกครูอ้นเพื่อรับ QR พร้อมเพย์ได้เลยนะครับ 😊`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "AiAon Edu-Verse Boxset 9 ชุดใหญ่ (HOME 349฿ / CLASS 499฿)",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 3.5 PDPA Opt-Out (mkt_optout)
  if (lower.includes("งดรับโปรโมชัน") || lower.includes("งดรับข่าวสาร") || lower.includes("ยกเลิกรับข่าวสาร")) {
    return {
      replyText:
        `รับทราบครับคุณ${displayName} 🙏 ระบบบันทึกการงดรับข้อความโปรโมชันให้เรียบร้อยแล้วครับ\n\n` +
        `การตั้งค่านี้จะไม่กระทบสิทธิ์การใช้งานและการดาวน์โหลดไฟล์ที่คุณ${displayName} เคยรับไว้ครับ หากต้องการสอบถามข้อมูลหรือขอรับไฟล์เพิ่มเติมสามารถทักแชตนี้ได้ตลอดเวลาครับ 😊`,
      detectedIntent: "GENERAL_CHAT",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 3.6 New Year 2570 Gift: SCH-EXAMLOCK-01
  if (
    lower.includes("examlock") ||
    lower.includes("ห้องสอบกันโกง") ||
    lower.includes("ของขวัญปีใหม่") ||
    lower.includes("รับของขวัญv2")
  ) {
    return {
      replyText:
        `🎁 ของขวัญปีใหม่ 2570 จากครูอ้นครับคุณ${displayName}!\n\n` +
        `ระบบห้องสอบออนไลน์กันโกง | Exam Lock [SCH-EXAMLOCK-01] (กระดาษคำตอบ 2B + กันสลับหน้าจอ + บล็อกแบ่งจอ Android + ล็อกจอ 3 Strike รอ PIN ครู + ส่งคะแนนเข้า Google Sheets ฟรีตลอดชีพ)\n\n` +
        `• แพ็กซอร์สโค้ด DIY + คู่มือตั้งค่า 2 นาที: แจกฟรี 0 บาท!\n` +
        `👉 รับไฟล์และดูตัวอย่างจริงได้ที่: https://www.aiaon.tech/systems/SCH-EXAMLOCK-01\n\n` +
        `• หากไม่มีเวลาตั้งค่าเอง มีบริการ VIP Setup (ครูอ้นติดตั้งให้พร้อมใช้ 100%): 990 บาท (ทัก "สนใจ VIP EXAMLOCK" เพื่อรับ QR พร้อมเพย์ได้เลยครับ) 😊`,
      detectedIntent: "FREEBIES",
      suggestedItem: "[SCH-EXAMLOCK-01] ระบบห้องสอบออนไลน์กันโกง | Exam Lock (DIY ฟรี 0฿ / VIP Setup 990฿)",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 4. Freebies / Passcode
  if (
    lower.includes("free69") ||
    lower.includes("แจกฟรี") ||
    lower.includes("ฟรี") ||
    lower.includes("รหัส")
  ) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName} ครูอ้นยินดีต้อนรับครับ! 🎉\n\n` +
        `คลังของแจกฟรี 0 บาท ครบทุกสายของ AiAon Tech:\n` +
        `🎁 ของขวัญปีใหม่ 2570: ระบบห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01 (DIY 0฿): https://www.aiaon.tech/systems/SCH-EXAMLOCK-01\n` +
        `1️⃣ คลังระบบโรงเรียนฟรี (รหัส "FREE69"): https://www.aiaon.tech/freebies (AONA07 SAR&ว.PA + AONE12 เช็กชื่อเผชิญเหตุ)\n` +
        `2️⃣ หนังสือ 100 คำสั่ง AI ครูฟรี (รหัส "AIAON100"): https://www.aiaon.tech/playbook?unlock=AIAON100\n` +
        `3️⃣ สื่อเด็ก Edu-Verse ฟรี 80 หน้า + Mission Passport: https://www.aiaon.tech/edu#mission-passport\n` +
        `4️⃣ สนามซ้อมสอบฟรี 15 ข้อ/วัน ครบ 11 สนาม: https://www.aiaon.tech/arenas\n\n` +
        `หากต้องการให้ครูอ้นแนะนำรายการไหนเพิ่มเติม สอบถามได้ตลอดเลยนะครับ 🙏`,
      detectedIntent: "FREEBIES",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 5. LINE Stickers 3D
  if (lower.includes("สติกเกอร์") || lower.includes("สติ๊กเกอร์") || lower.includes("sticker")) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! รับทำสติกเกอร์ LINE คาแรกเตอร์ครู 3D ครบวงจร ปั้นจากรูปถ่ายจริง ดูแลขึ้น LINE STORE 100% + ส่ง Gift ฟรี + แถมไฟล์ PNG ครบทุกท่าครับ 🎨✨\n\n` +
        `• STK-08 (8 รูป): 990 บาท (1–2 วัน)\n` +
        `• STK-16 (16 รูป • ขายดี #1 แบบครูอ้น): 1,490 บาท (2–3 วัน)\n` +
        `• STK-24 (24 รูป • คละ 2–3 ชุด): 1,990 บาท (3–4 วัน)\n\n` +
        `🌐 ดูตัวอย่างผลงานจริงและสั่งทำได้ที่: https://www.aiaon.tech/line-stickers\n` +
        `สนใจแพ็กเกจไหนแจ้งครูอ้นในแชตนี้ได้เลยนะครับ 😊`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "สติกเกอร์ LINE คาแรกเตอร์ครู 3D (STK-16)",
      suggestedAmount: 1490,
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 6. Attendance Check System
  if (lower.includes("เช็คชื่อ") || lower.includes("เชคชื่อ") || lower.includes("attendance")) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! มีระบบเช็คชื่อนักเรียนครับ เป็นระบบยอดนิยมของครูไทยเลย คือ "ระบบเช็คชื่อนักเรียน Smart Attendance & LINE แจ้งเตือน V2" (รหัส AONE01) ครับ 📱✨\n\n` +
        `จุดเด่นคือเช็คชื่อผ่านมือถือได้ใน 2 วินาที แจ้งเตือนผู้ปกครองอัตโนมัติ และสรุปสถิติลง Google Sheets ให้ครบถ้วนครับ\n\n` +
        `ราคาเพียง 490 บาท (ซื้อขาดตลอดชีพ อัปเดตฟรี ไร้รายเดือน) หากต้องการให้ครูอ้นช่วยติดตั้งให้พร้อมใช้ มีบริการ VIP Setup (Tier 1: +190฿, Tier 2 มาตรฐาน: +350฿, Tier 3: +690฿) ให้ด้วยครับผม 😊`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "ระบบเช็คชื่อนักเรียน Smart Attendance & LINE แจ้งเตือน V2 (AONE01)",
      suggestedAmount: 490,
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 7. Certificate Verification System
  if (lower.includes("เกียรติบัตร") || lower.includes("certificate")) {
    return {
      replyText:
        `สวัสดีครับคุณ${displayName}! มีระบบเกียรติบัตรครับ เป็น "ระบบเกียรติบัตร QR Code Verify" (รหัส AONA03) ครับ 🎓✨\n\n` +
        `ระบบนี้ช่วยสร้างเกียรติบัตร PDF จาก Google Slides ได้อัตโนมัติ มี QR Code สแกนตรวจสอบความถูกต้องได้จริง และส่งเข้าอีเมลผู้รับได้ทันทีครับ\n\n` +
        `ราคา 690 บาท (ซื้อขาดตลอดชีพ อัปเดตฟรี) หรือหากต้องการบริการติดตั้งพร้อมใช้ VIP Setup ก็มีดูแลให้ครับ (เริ่มต้น +190฿, มาตรฐาน +350฿) 😊`,
      detectedIntent: "CONSULTATION",
      suggestedItem: "ระบบเกียรติบัตร QR Code Verify (AONA03)",
      suggestedAmount: 690,
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: false,
    };
  }

  // 8. Transfer Amount / Ready to Buy / Price inquiry (LINE OA PromptPay products)
  if (
    lower.includes("โอนกี่บาท") ||
    lower.includes("ต้องโอน") ||
    lower.includes("จ่ายกี่บาท") ||
    lower.includes("กี่บาท") ||
    lower.includes("เท่าไหร่") ||
    lower.includes("ขอเลขบัญชี") ||
    lower.includes("พร้อมเพย์") ||
    lower.includes("สั่งซื้อ") ||
    lower.includes("โอนเงิน") ||
    lower.includes("สนใจ")
  ) {
    let matchedItem = "ระบบนวัตกรรมจาก AiAon Tech";
    let matchedAmount = 490;
    let isGasSystem = true;

    // Scan current message + recent history to detect exact product
    const scanSources = [text, ...[...recentHistory].reverse().map((h) => h.text)];
    for (const src of scanSources) {
      const s = src.toLowerCase();
      if (s.includes("vpa-vol3") || s.includes("eb-vpa-31") || (s.includes("mastery") && s.includes("vol.3")) || (s.includes("ว.pa") && s.includes("199"))) {
        matchedItem = "E-Book คู่มือใช้ AI ทำ ว.PA ฉบับจับมือทำ + 24 คำสั่งก๊อปวางได้ทันที (E-Book เล่ม 3) [VPA-VOL3] (33 หน้า A4 พรีเมียม)";
        matchedAmount = 199;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-6pack") || (s.includes("edu-verse en") && (s.includes("6-pack") || s.includes("6 เล่ม") || s.includes("690")))) {
        matchedItem = "Edu-Verse EN 6-Pack Complete Collection [EDU-EN-PACK12..MINDSET12] (72 หน้า)";
        matchedAmount = 690;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-pack12") || (s.includes("edu-verse en") && s.includes("vol.1"))) {
        matchedItem = "Edu-Verse EN Vol.1 — Little Superstars [EDU-EN-PACK12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-sel12") || (s.includes("edu-verse en") && s.includes("vol.2"))) {
        matchedItem = "Edu-Verse EN Vol.2 — Calm Down SEL Toolkit [EDU-EN-SEL12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-phonics12") || (s.includes("edu-verse en") && s.includes("vol.3"))) {
        matchedItem = "Edu-Verse EN Vol.3 — Phonics & Sight Words [EDU-EN-PHONICS12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-routine12") || (s.includes("edu-verse en") && s.includes("vol.4"))) {
        matchedItem = "Edu-Verse EN Vol.4 — Daily Routine & Chore Chart [EDU-EN-ROUTINE12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-math12") || (s.includes("edu-verse en") && s.includes("vol.5"))) {
        matchedItem = "Edu-Verse EN Vol.5 — Kids Math & Number Sense [EDU-EN-MATH12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("edu-en-mindset12") || (s.includes("edu-verse en") && s.includes("vol.6"))) {
        matchedItem = "Edu-Verse EN Vol.6 — Growth Mindset & Kindness [EDU-EN-MINDSET12] (12 หน้า)";
        matchedAmount = 149;
        isGasSystem = false;
        break;
      }
      if (s.includes("class") && (s.includes("499") || s.includes("boxset") || s.includes("edu"))) {
        matchedItem = "Boxset AiAon Edu-Verse ครบ 9 ชุดใหญ่ (CLASS Edition)";
        matchedAmount = 499;
        isGasSystem = false;
        break;
      }
      if ((s.includes("home") && (s.includes("349") || s.includes("boxset"))) || s.includes("boxset นิทาน")) {
        matchedItem = "Boxset AiAon Edu-Verse ครบ 9 ชุดใหญ่ (HOME Edition)";
        matchedAmount = 349;
        isGasSystem = false;
        break;
      }
      if (s.includes("stk-24") || s.includes("1,990")) {
        matchedItem = "สติกเกอร์ LINE คาแรกเตอร์ครู 3D (STK-24 • 24 รูป)";
        matchedAmount = 1990;
        isGasSystem = false;
        break;
      }
      if (s.includes("stk-16") || s.includes("1,490") && s.includes("สติกเกอร์")) {
        matchedItem = "สติกเกอร์ LINE คาแรกเตอร์ครู 3D (STK-16 • 16 รูป)";
        matchedAmount = 1490;
        isGasSystem = false;
        break;
      }
      if (s.includes("stk-08") || (s.includes("990") && s.includes("สติกเกอร์"))) {
        matchedItem = "สติกเกอร์ LINE คาแรกเตอร์ครู 3D (STK-08 • 8 รูป)";
        matchedAmount = 990;
        isGasSystem = false;
        break;
      }
      if (s.includes("คู่หูสอบติด") || s.includes("prep01")) {
        matchedItem = "แพ็กคู่หูสอบติดครูผู้ช่วย (KruRank PRO + อัลบั้ม 10 เพลงกฎหมาย)";
        matchedAmount = 390;
        isGasSystem = false;
        break;
      }
      if (s.includes("aona09") || s.includes("แจ้งซ่อม")) {
        matchedItem = "ระบบแจ้งซ่อมอาคารสถานที่ผ่าน QR + แจ้งเตือนช่างอัตโนมัติ (โรงเรียน & SME) (AONA09)";
        matchedAmount = 690;
        break;
      }
      if (s.includes("aona10") || s.includes("สุขาภิบาล") || s.includes("แม่บ้าน")) {
        matchedItem = "ระบบตรวจงานแม่บ้านและสุขาภิบาล 3 เวลา ผ่าน QR (แจ้งเตือนเรียลไทม์) (AONA10)";
        matchedAmount = 590;
        break;
      }
      if (s.includes("aona03") || s.includes("เกียรติบัตร")) {
        matchedItem = "ระบบเกียรติบัตร QR Code Verify (AONA03)";
        matchedAmount = 690;
        break;
      }
      if (s.includes("aone01") || s.includes("เช็คชื่อ") || s.includes("เชคชื่อ")) {
        matchedItem = "ระบบเช็คชื่อนักเรียน Smart Attendance & LINE แจ้งเตือน V2 (AONE01)";
        matchedAmount = 490;
        break;
      }
      if (s.includes("4,990") || s.includes("เหมาคลัง 20")) {
        matchedItem = "แพ็กเกจเหมาคลัง 20 ระบบ Google Apps Script ตลอดชีพ";
        matchedAmount = 4990;
        break;
      }
    }

    const vipNote = isGasSystem
      ? ` (หรือหากต้องการบริการติดตั้งพร้อมใช้ VIP Setup ด้วย จะเป็น ${(matchedAmount + 350).toLocaleString()} บาทครับ)`
      : "";

    return {
      replyText:
        `ยินดีเลยครับคุณ${displayName}! สำหรับ ${matchedItem} ยอดชำระคือ ${matchedAmount.toLocaleString()} บาทครับผม${vipNote} 🙏\n\n` +
        `📦 รายการ: ${matchedItem}\n` +
        `💰 ราคา: ${matchedAmount.toLocaleString()} บาท\n` +
        `━━━━━━━━━━━━━━━\n` +
        `🏦 บัญชีพร้อมเพย์: 098-726-2942 (ธ.ไทยพาณิชย์: 850-290019-4)\n` +
        `👤 ชื่อบัญชี: นายจิรวัฒน์ เดชเส้ง (ครูอ้น AiAon Tech)\n\n` +
        `คุณสามารถสแกน QR Code พร้อมเพย์ที่แนบมาด้านล่างได้เลยครับ เมื่อโอนเรียบร้อยแล้ว ส่ง "รูปสลิปโอนเงิน" เข้ามาในแชตนี้ได้เลยครับ ระบบจะตรวจสอบและจัดส่งสิทธิ์/ลิงก์ไฟล์ให้ทันทีครับ! ⚡`,
      detectedIntent: "REQUEST_ORDER",
      suggestedItem: matchedItem,
      suggestedAmount: matchedAmount,
      shouldAttachPromptPayQr: true,
      shouldEscalateTelegram: false,
    };
  }

  // 9. Escalation / Official Quotes / Custom request
  if (
    lower.includes("ใบเสนอราคา") ||
    lower.includes("หักภาษี") ||
    lower.includes("สั่งทำ") ||
    lower.includes("คุยกับครูอ้น") ||
    lower.includes("ติดต่อครูอ้น")
  ) {
    return {
      replyText:
        `ยินดีครับคุณ${displayName}! สำหรับการขอใบเสนอราคาทางการ งานสั่งทำระบบเฉพาะ หรือต้องการปรึกษาครูอ้นโดยตรง ผมได้ส่งเรื่องแจ้งเตือนไปยังครูอ้นเรียบร้อยแล้วครับ 🔔\n\n` +
        `⏰ รอบเวลาทำการของครูอ้น:\n` +
        `• ครูอ้นจะตรวจสอบและตอบกลับโดยตรงในรอบเวลาพักเที่ยง (12:00–13:00 น.) หรือหลังเลิกเรียน (16:30–22:00 น.) ครับผม\n\n` +
        `สามารถพิมพ์รายละเอียดเพิ่มเติมหรือทิ้งเบอร์ติดต่อไว้ในแชตนี้ได้เลยนะครับ ขอบคุณมากครับ 🙏✨`,
      detectedIntent: "ESCALATION",
      shouldAttachPromptPayQr: false,
      shouldEscalateTelegram: true,
      escalateReason: "ลูกค้าขอดำเนินการเรื่องใบเสนอราคา / งานสั่งทำ / ติดต่อครูอ้น",
    };
  }

  // 10. General Consultation (All 2026 Pillars)
  return {
    replyText:
      `สวัสดีครับคุณ${displayName} ครูอ้นยินดีต้อนรับครับ! 🙏✨\n\n` +
      `ไม่ทราบว่าสนใจด้านไหนเป็นพิเศษ แจ้งครูอ้นได้เลยนะครับ:\n\n` +
      `🎯 สนามซ้อมสอบออนไลน์ 11 สนาม (ฟรี 15 ข้อ/วัน + ชีต ShortNote): https://www.aiaon.tech/arenas\n` +
      `🐾 สื่อเด็กเล็กไร้จอ & นิทานแก๊ง 6 แมว (Edu-Verse): https://www.aiaon.tech/edu\n` +
      `⚡ คลัง 20+ ระบบโรงเรียน Google Apps Script: https://www.aiaon.tech/digital-vault\n` +
      `📚 คลัง 30 E-Books & คู่มือครู AI: https://www.aiaon.tech/ebooks\n` +
      `🎨 สตูดิโอ & งานสร้างสรรค์ (สติกเกอร์ LINE 3D / ร้านเพลง & BGM ว.PA): https://www.aiaon.tech/line-stickers • https://www.aiaon.tech/music-store\n\n` +
      `หรือพิมพ์ชื่อสนามสอบ/ระบบที่สนใจสอบถามได้ตลอดเวลาเลยครับ 😊`,
    detectedIntent: "CONSULTATION",
    shouldAttachPromptPayQr: false,
    shouldEscalateTelegram: false,
  };
}
