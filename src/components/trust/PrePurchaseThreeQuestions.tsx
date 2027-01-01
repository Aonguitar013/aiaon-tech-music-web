import React from "react";
import { HelpCircle, MessageCircle, CheckCircle2 } from "lucide-react";
import { getLineOrderUrl } from "@/lib/line";
import type { TrustVariant } from "./ThaiTrustStrip";

interface PrePurchaseThreeQuestionsProps {
  variant: TrustVariant;
  productName?: string;
  className?: string;
}

interface QAItem {
  q: string;
  a: string;
}

const QUESTIONS_BY_VARIANT: Record<
  TrustVariant,
  {
    accentBorderCls: string;
    accentBadgeCls: string;
    accentTextCls: string;
    items: [QAItem, QAItem, QAItem];
  }
> = {
  systems: {
    accentBorderCls: "border-blue-200/90",
    accentBadgeCls: "bg-[#EFF6FF] text-[#1E40AF] border-blue-200",
    accentTextCls: "text-[#1E40AF]",
    items: [
      {
        q: "ไม่เก่งโค้ดหรือไม่ถนัดไอที จะติดตั้งใช้งานเองได้จริงไหม?",
        a: "ได้ครับ ทุกชุดมีคู่มือภาษาไทยแบบทำตามทีละขั้น (2–5 นาทีเสร็จ) เพียงคัดลอก Google Sheets แล้วกด Deploy หรือหากไม่มีเวลา สามารถเลือกแพ็กเกจ VIP Setup ให้ครูอ้นขึ้นระบบพร้อมนำเข้ารายชื่อให้จบใน 24 ชม. ได้เลยครับ",
      },
      {
        q: "ข้อมูลนักเรียนและครูจะรั่วไหลไหม ผิด พ.ร.บ. PDPA หรือเปล่า?",
        a: "ปลอดภัย 100% ครับ เพราะระบบทำงานและเก็บฐานข้อมูลทั้งหมดไว้ใน Google Drive ของคุณครูหรือโรงเรียนเองโดยตรง ไม่มีเซิร์ฟเวอร์กลางภายนอกมาดูดข้อมูล ผู้ขายไม่สามารถเข้าถึงข้อมูลโรงเรียนได้เลย",
      },
      {
        q: "ใช้เงินงบประมาณโรงเรียนเบิกได้ไหม ต้องลงระบบ e-GP หรือเปล่า?",
        a: "เบิกได้ครับ สำหรับแพ็กเกจไม่เกิน 5,000 บาท สามารถจัดซื้อวิธีเฉพาะเจาะจงตามระเบียบพัสดุฯ ข้อ 22 (ไม่เกินวงเงินที่ต้องลง e-GP) โดยบนหน้านี้มีเครื่องมือสร้างบันทึกขอซื้อ ใบเสนอราคา และ TOR ย่อ 1 หน้าให้พร้อมพิมพ์ PDF ทันทีครับ",
      },
    ],
  },
  "ai-services": {
    accentBorderCls: "border-blue-200/90",
    accentBadgeCls: "bg-[#EFF6FF] text-[#1E40AF] border-blue-200",
    accentTextCls: "text-[#1E40AF]",
    items: [
      {
        q: "ส่งคลิปการสอน ว.PA หรือไฟล์ใบงานนักเรียนให้ตรวจ ปลอดภัยตาม PDPA ไหม?",
        a: "ปลอดภัยครับ ระบบประมวลผลแบบ Zero-Retention ลบไฟล์ชั่วคราวออกทันทีหลังสร้างรายงานเสร็จ ไม่นำคลิปหรือข้อมูลนักเรียนไปเผยแพร่หรือฝึกโมเดลต่อ 100%",
      },
      {
        q: "ค่าสถิติวิจัยและคะแนนตรวจใบงานแม่นยำแค่ไหน AI จะคิดเลขผิดไหม?",
        a: "ไม่ให้ AI คิดเลขเองครับ เราใช้สคริปต์ Python คำนวณสถิติจริง 100% (E1/E2, Mean, S.D., Dependent t-test, p-value) และตรวจข้อสอบปรนัยด้วยสูตรตรง พร้อมติดธงเตือนให้ครูตรวจซ้ำกรณีลายมือจาง",
      },
      {
        q: "สั่งแล้วต้องรอกี่ชั่วโมง และถ้าอยากแก้รายละเอียดเพิ่มเติมทักใครได้?",
        a: "หลังโอนและส่งข้อมูลครบ ระบบและครูอ้นส่งมอบงานพร้อมรายงาน PDF/Word/Excel ภายในเวลาที่แจ้งในแต่ละแพ็กเกจ และสามารถทักสอบถามหรือขอคำแนะนำปรับแก้ได้โดยตรงที่ LINE OA @deu6776s ครับ",
      },
    ],
  },
  edu: {
    accentBorderCls: "border-amber-200/90",
    accentBadgeCls: "bg-[#FEF3E2] text-[#9A3412] border-amber-200",
    accentTextCls: "text-[#9A3412]",
    items: [
      {
        q: "ลูกวัย 3–7 ขวบติดจอมือถืออยู่แล้ว จะยอมมานั่งทำใบงานกระดาษไหม?",
        a: "ออกแบบมาเพื่อแก้ปัญหานี้โดยเฉพาะครับ แต่ละชุดมีคาแรกเตอร์แก๊ง 6 แมว + นิทาน 2 ภาษา + เพลงท่าทาง Hybrid QR ให้พ่อแม่ชวนเล่นเป็นภารกิจสั้นๆ วันละ 10–15 นาที เด็กจะสนุกเหมือนเล่นเกมโดยไม่ต้องจ้องจอครับ",
      },
      {
        q: "บ้านไม่มีเครื่องปริ้นต์สี ปริ้นต์ขาว-ดำยังใช้ได้สวยและชัดไหม?",
        a: "ใช้ได้ดีเลยครับ เส้นภาพออกแบบความหนาและคอนทราสต์เผื่อการปริ้นต์ขาว-ดำ A4 ไว้แล้ว เด็กสามารถระบายสีทับเพิ่มความสนุกและฝึกกล้ามเนื้อมัดเล็กได้อีกด้วยครับ",
      },
      {
        q: "โอนเงินแล้วต้องรอแอดมินนานไหม และปริ้นต์ซ้ำให้ลูกคนเล็กได้ไหม?",
        a: "ไม่ต้องรอครับ ส่งสลิปใน LINE OA @deu6776s ระบบ AI ตรวจยอดและส่งลิงก์ไฟล์ PDF ให้ทันทีใน 1–3 วินาที เก็บไว้ปริ้นต์ซ้ำกี่ครั้งก็ได้ตลอดชีพ (สำหรับแพ็กเกจ CLASS สามารถพิมพ์แจกเด็กทั้งห้องเรียนได้อย่างถูกต้องครับ)",
      },
    ],
  },
  arenas: {
    accentBorderCls: "border-orange-200/90",
    accentBadgeCls: "bg-[#FFF7ED] text-[#C2410C] border-orange-200",
    accentTextCls: "text-[#C2410C]",
    items: [
      {
        q: "คลังข้อสอบและกฎหมายอัปเดตตามเกณฑ์สอบปี 2570 ล่าสุดจริงไหม?",
        a: "อัปเดตล่าสุดปี 2570 ทุกสนามครับ ทั้งกฎหมาย 6 ฉบับ ก.พ. e-Exam, เกณฑ์ครูผู้ช่วย ว 6/2569–2570, นสต. ปราบปราม-อำนวยการ และ TGAT TCAS70 พร้อมเฉลยละเอียด 4 มิติที่ชี้จุดหลอกในข้อสอบจริง",
      },
      {
        q: "ซ้อมสอบบนมือถือได้ไหม ต้องโหลดแอปให้เปลืองพื้นที่เครื่องหรือเปล่า?",
        a: "ซ้อมบนมือถือได้ทันทีผ่านเบราว์เซอร์ (Safari / Chrome) ไม่ต้องโหลดแอปครับ ออกแบบปุ่มใหญ่กดง่ายด้วยนิ้วโป้ง มีกระดาษคำตอบ OMR 2B และจับเวลาเหมือนห้องสอบจริง",
      },
      {
        q: "ทดลองฟรีกับ PRO ต่างกันยังไง และโอน PromptPay แล้วได้สิทธิ์เลยไหม?",
        a: "ทดลองฟรีได้วันละ 15 ข้อครบทุกสนามแบบไม่ต้องผูกบัตรครับ ส่วนสมาชิก PRO ปลดล็อกข้อสอบเต็มคลัง โหมดตีบอสจุดหลอก และจับเวลาเสมือนจริง เมื่อโอน PromptPay และอัปโหลดสลิป ระบบ SlipOK อนุมัติสิทธิ์ให้ทันทีใน 1–3 วินาทีครับ",
      },
    ],
  },
  ebooks: {
    accentBorderCls: "border-amber-200/90",
    accentBadgeCls: "bg-[#FEF3E2] text-[#9A3412] border-amber-200",
    accentTextCls: "text-[#9A3412]",
    items: [
      {
        q: "เปิดอ่านใน GoodNotes บน iPad หรือปริ้นต์เข้าเล่มอ่านเองได้ไหม?",
        a: "ได้ทั้งคู่ครับ ไฟล์เป็น PDF ความละเอียดสูง ไม่มีลายน้ำบังข้อความ นำเข้า GoodNotes / Notability เพื่อจดโน้ตเพิ่มได้ทันที หรือสั่งปริ้นต์ขนาด A4 ได้คมชัดทุกหน้าครับ",
      },
      {
        q: "เนื้อหาอัปเดตตามเกณฑ์ ว.PA และกฎหมายปี 2570 ล่าสุดหรือยัง?",
        a: "อัปเดตครบถ้วนสำหรับรอบประเมินและสนามสอบปี 2570 แล้วครับ พร้อมตัวอย่างจริงที่นำไปปรับใช้หน้างานได้ทันทีโดยไม่ต้องเริ่มจากศูนย์",
      },
      {
        q: "โอนเงินแล้วรับไฟล์ยังไง ถ้าเผลอลบไฟล์หรือเปลี่ยนเครื่องโหลดซ้ำได้ไหม?",
        a: "โอนผ่าน PromptPay และส่งสลิปใน LINE OA @deu6776s รับลิงก์ดาวน์โหลดทันทีใน 1–3 วินาทีครับ หากเปลี่ยนเครื่องหรือทำลิงก์หาย สามารถทักแจ้งชื่อ/รหัสสินค้าให้ครูอ้นส่งลิงก์สำรองให้ใหม่ได้ฟรีตลอดครับ",
      },
    ],
  },
};

export function PrePurchaseThreeQuestions({
  variant,
  productName,
  className = "",
}: PrePurchaseThreeQuestionsProps) {
  const cfg = QUESTIONS_BY_VARIANT[variant];
  const lineAskText = productName
    ? `สวัสดีครับครูอ้น มีคำถามเพิ่มเติมก่อนตัดสินใจเกี่ยวกับ "${productName}" ครับ`
    : "สวัสดีครับครูอ้น ขอสอบถามรายละเอียดเพิ่มเติมก่อนตัดสินใจสั่งซื้อครับ";

  return (
    <section
      aria-label="3 คำถามก่อนตัดสินใจ"
      className={`rounded-3xl border ${cfg.accentBorderCls} bg-white p-5 sm:p-8 shadow-xs ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold font-prompt ${cfg.accentBadgeCls}`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>3 คำถามก่อนตัดสินใจ</span>
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#1C1917]">
            เช็กให้ชัวร์ก่อนเลือก — ตอบตรงไปตรงมา 3 ข้อที่คนถามบ่อยที่สุด
          </h2>
        </div>

        <a
          href={getLineOrderUrl(lineAskText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-2.5 text-xs sm:text-sm font-bold font-prompt text-[#1C1917] transition-colors hover:border-[#06C755] hover:bg-emerald-50/70"
        >
          <MessageCircle className="h-4 w-4 text-[#007A36]" />
          <span>ทักถามครูอ้น LINE @deu6776s</span>
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {cfg.items.map((item, idx) => (
          <article
            key={idx}
            className="flex flex-col rounded-2xl border border-stone-200/80 bg-[#FAF8F5]/70 p-4 sm:p-5"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold font-prompt tabular-nums ${cfg.accentBadgeCls}`}
              >
                {idx + 1}
              </span>
              <h3 className="text-sm sm:text-base font-bold leading-snug text-[#1C1917]">
                {item.q}
              </h3>
            </div>
            <p className="mt-3 text-xs sm:text-sm leading-[1.7] text-[#57534E]">
              {item.a}
            </p>
            <div className={`mt-auto pt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold font-prompt ${cfg.accentTextCls}`}>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>ยืนยันและดูแลโดยครูอ้นโดยตรง</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
