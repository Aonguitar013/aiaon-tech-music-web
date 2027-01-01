"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Lock,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface FaqItem {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

const GAS_RED_SCREEN_STEPS = [
  {
    step: "ขั้นที่ 1",
    actionLabel: "ขั้นสูง (Advanced)",
    title: "กดปุ่ม “ขั้นสูง (Advanced)”",
    desc: "เมื่อเห็นหน้าต่าง “Google ยังไม่ได้ตรวจสอบแอปนี้” ไม่ต้องตกใจครับ ให้มองมุมซ้ายล่างแล้วคลิกคำว่า “ขั้นสูง” (หรือ Advanced)",
    mockHint: "Google ยังไม่ได้ตรวจสอบแอปนี้ → [ ขั้นสูง ]",
  },
  {
    step: "ขั้นที่ 2",
    actionLabel: "ไปที่ ... (ไม่ปลอดภัย)",
    title: "กด “ไปที่ชื่อระบบ (ไม่ปลอดภัย)”",
    desc: "ข้อความนี้ Google แสดงอัตโนมัติกับสคริปต์ส่วนตัวทุกตัวที่รันบน Drive ของคุณครูเอง กดลิงก์บรรทัดล่างสุดเพื่อไปต่อได้เลยครับ",
    mockHint: "→ ไปที่ระบบของคุณครู (ไม่ปลอดภัย)",
  },
  {
    step: "ขั้นที่ 3",
    actionLabel: "อนุญาต (Allow)",
    title: "กดปุ่ม “อนุญาต (Allow)”",
    desc: "ยืนยันให้สคริปต์ทำงานกับ Google Sheets ในไฟล์นี้ของคุณครูเพียงครั้งเดียว ครั้งต่อไปเปิดใช้งานได้ทันทีไม่ต้องกดซ้ำครับ",
    mockHint: "สิทธิ์เฉพาะไฟล์นี้เท่านั้น → [ อนุญาต ]",
  },
] as const;

const VOC_FAQ_ITEMS: FaqItem[] = [
  {
    id: "obj-01",
    tag: "มือใหม่ / ไม่เป็นโค้ด",
    question: "ใช้ Google Sheets ไม่ค่อยคล่อง และเขียนโค้ดไม่เป็นเลย จะติดตั้งใช้งานได้ไหม?",
    answer:
      "ได้ 100% ครับ ไม่ต้องเขียนโค้ดแม้แต่บรรทัดเดียว ทุกแพ็กเกจมีคู่มือติดตั้งภาษาไทยแบบทีละขั้นพร้อมภาพประกอบและชุดข้อมูลตัวอย่าง (Demo Data) ให้กดทำสำเนาลง Google Drive ใช้งานได้ภายใน 2–3 นาที หรือหากต้องการความสะดวกรวดเร็วที่สุด สามารถเลือกแพ็กเกจ VIP Setup ให้ครูอ้นติดตั้งและตั้งค่าให้พร้อมใช้งานจริงทันทีครับ",
  },
  {
    id: "obj-02",
    tag: "จอแดง Google",
    question: "ทำไมตอนเปิดใช้งานครั้งแรกถึงขึ้นหน้าจอเตือนสีแดงของ Google? เป็นไวรัสหรือเปล่า?",
    answer:
      "ไม่ใช่ไวรัส 100% ครับ หน้าจอเตือนสีแดงเป็นระบบแจ้งเตือนมาตรฐานของ Google Apps Script สำหรับสคริปต์ที่คุณครูคัดลอกมาเป็นเจ้าของเองใน Google Drive (ไม่ได้เผยแพร่ผ่าน Google Marketplace) โค้ดทุกบรรทัดเปิดตรวจสอบได้ ไม่มีสคริปต์แอบส่งข้อมูลออกภายนอก กดตาม 3 ขั้นตอนด้านบนเพียงครั้งเดียวก็ใช้งานได้ตลอดครับ",
  },
  {
    id: "obj-03",
    tag: "เปิดใน LINE / เมล ร.ร.",
    question: "เปิดลิงก์จากในแชต LINE แล้วหน้าจอขาวค้าง หรือใช้อีเมลโรงเรียน (@school.ac.th) แล้วติดบล็อก ทำยังไงดี?",
    answer:
      "แก้ได้ใน 2 ข้อง่ายๆ ครับ: (1) หากกดลิงก์จากในแชต LINE แล้วโหลดค้าง ให้แตะปุ่มมุมขวาล่างเลือก “เปิดด้วยเบราว์เซอร์เริ่มต้น (Chrome / Safari)” จะเข้าใช้งานได้ทันที และ (2) แนะนำให้ใช้บัญชี @gmail.com ส่วนตัวในการคัดลอกและติดตั้งไฟล์ครั้งแรก เพื่อไม่ให้ติดนโยบายจำกัดสิทธิ์ Apps Script ของผู้ดูแลระบบอีเมลโรงเรียนครับ",
  },
  {
    id: "obj-04",
    tag: "ปรับแต่งตามโรงเรียน",
    question: "สามารถปรับแก้ชื่อโรงเรียน โลโก้ รายวิชา หรือคอลัมน์ให้ตรงกับบริบทโรงเรียนเราได้ไหม?",
    answer:
      "ปรับแก้ได้อย่างอิสระ 100% ครับ เพราะแพ็กเกจ DIY มอบซอร์สโค้ดเต็มและไฟล์ Google Sheets ให้คุณครูเป็นเจ้าของสิทธิ์ขาด สามารถเปลี่ยนชื่อโรงเรียน โทนสี หรือปรับโครงสร้างตารางต่อยอดได้ไม่จำกัด ส่วนแพ็กเกจ VIP Setup ครูอ้นจะใส่ชื่อโรงเรียน โลโก้ และตั้งค่าพื้นฐานให้ครบพร้อมใช้งานจริงครับ",
  },
  {
    id: "obj-05",
    tag: "ความมั่นใจการโอน & ส่งไฟล์",
    question: "โอนเงินแล้วจะได้ไฟล์ตอนไหน? มั่นใจได้อย่างไรว่าไม่โดนโกง?",
    answer:
      "มั่นใจได้ 100% ครับ บัญชีรับโอนเป็นชื่อจริง “นายจิรวัฒน์ เดชเส้ง” (ครูอ้น รร.หาดใหญ่วิทยาลัย) และเมื่อคุณครูส่งสลิปใน LINE OA @deu6776s ระบบ SlipOK จะตรวจสอบสลิปและจัดส่งลิงก์ดาวน์โหลดไฟล์ ZIP + คู่มือเข้าแชตให้อัตโนมัติทันทีภายใน 3 วินาที ตลอด 24 ชั่วโมง ไม่ต้องรอแอดมินตอบครับ",
  },
  {
    id: "obj-06",
    tag: "ราคา / เบิกงบโรงเรียน",
    question: "ซื้อขาดไม่มีค่ารายเดือนจริงไหม? และสามารถหารกับเพื่อนครูหรือเบิกงบโรงเรียนได้หรือไม่?",
    answer:
      "จ่ายครั้งเดียวจบ ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือนหรือรายปีครับ เพราะตัวระบบรันฟรีบน Google Workspace ของคุณครูเอง สำหรับโรงเรียนที่ต้องการเบิกงบประมาณ สามารถเลือกแพ็กเกจเหมาโรงเรียน (B2B School License เริ่มต้น 2,900฿ / 4,900฿ ยกเว้น e-GP ตาม กค 0405.4/ว 322 และเบิกหมวดค่าวัสดุตาม นร 0704/ว 37) พร้อมขอใบเสนอราคาลงนามจริงและชุดเอกสารพัสดุได้ฟรีทาง LINE OA @deu6776s ครับ",
  },
  {
    id: "obj-07",
    tag: "บริการหลังการขาย",
    question: "ถ้าลองติดตั้งเองแล้วติดขัดบางขั้นตอน มีคนคอยช่วยดูให้ไหม?",
    answer:
      "มีครับ หากติดขัดขั้นตอนไหน สามารถแคปหน้าจอส่งมาสอบถามทาง LINE OA @deu6776s ได้โดยตรง ครูอ้นช่วยแนะนำแนวทางแก้ไขให้จนระบบพร้อมใช้งานจริงครับ",
  },
];

export function GasTrustFaqSection() {
  const [openId, setOpenId] = useState<string | null>(VOC_FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-labelledby="gas-trust-faq-heading"
      className="mx-auto mt-14 max-w-4xl space-y-8"
    >
      {/* Part 1: Visual 3-Step Red-Screen GAS Guide */}
      <div className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50/50 via-white to-slate-50 p-5 shadow-xs sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
              <AlertTriangle className="h-3.5 w-3.5" />
              คู่มือภาพ 3 คลิก • หมดกังวลเรื่องจอเตือน Google
            </span>
            <h2
              id="gas-trust-faq-heading"
              className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              วิธีผ่านหน้าจอเตือนสีแดงของ Google ใน 10 วินาที (ไม่ใช่ไวรัส!)
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              ระบบรันบน Google Apps Script ส่วนตัวของคุณครูเอง จึงขึ้นแจ้งเตือนมาตรฐานของ Google ในครั้งแรกเพียงครั้งเดียว ทำตาม 3 คลิกนี้ใช้งานได้ทันทีครับ
            </p>
          </div>
        </div>

        {/* 3 Visual Step Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {GAS_RED_SCREEN_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-7 items-center rounded-full bg-blue-600 px-2.5 text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <MousePointerClick className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>

              {/* Clean Mini UI Hint Bar */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-[11px] font-semibold text-slate-500">
                  ตำแหน่งที่กด ({idx + 1}/3)
                </p>
                <p className="mt-0.5 text-xs font-bold text-blue-700">
                  {item.mockHint}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Reassurance Badge */}
        <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 sm:items-center">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Lock className="h-4 w-4" />
            </div>
            <p className="text-xs font-bold leading-relaxed text-slate-800 sm:text-sm">
              ข้อมูลทั้งหมดเก็บใน Google Drive ของครู 100% ครูอ้นเข้าถึงข้อมูลโรงเรียนไม่ได้
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-white px-3 py-1 text-[11px] font-bold text-blue-700 border border-blue-200 sm:self-center">
            <ShieldCheck className="h-3.5 w-3.5" />
            ปลอดภัยตาม PDPA 100%
          </span>
        </div>
      </div>

      {/* Part 2: Interactive Accordion FAQ (Top VOC Objections) */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <HelpCircle className="h-3.5 w-3.5" />
              คำถามที่ครูถามบ่อยก่อนตัดสินใจ (FAQ)
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
              เคลียร์ชัดทุกข้อกังวลก่อนสั่งซื้อและติดตั้งจริง
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            SlipOK ส่งไฟล์อัตโนมัติใน 3 วิ
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {VOC_FAQ_ITEMS.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            return (
              <div key={faq.id} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(faq.id)}
                  className="flex w-full items-start justify-between gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
                    <span className="inline-flex w-fit shrink-0 items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                      {faq.tag}
                    </span>
                    <span className="text-sm font-bold leading-snug text-slate-900">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="mt-2 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm leading-relaxed text-slate-700"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
