"use client";

import React, { useState } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type KitTab = "memo" | "tor" | "quotation";

const KIT_TEMPLATES: Record<
  KitTab,
  {
    label: string;
    subtitle: string;
    content: string;
  }
> = {
  memo: {
    label: "1. ร่างบันทึกขอซื้อ (เสนอ ผอ.)",
    subtitle: "ตามระเบียบกระทรวงการคลังฯ พ.ศ. 2560 ข้อ 22 และข้อ 79 วรรคหนึ่ง (วิธีเฉพาะเจาะจง)",
    content: `บันทึกข้อความ
ส่วนราชการ  กลุ่มงานบริหารวิชาการ / งานเทคโนโลยีสารสนเทศ โรงเรียน............................................
ที่ ........................................                    วันที่ ........ เดือน .................... พ.ศ. 2570
เรื่อง  ขอความเห็นชอบจัดซื้อชุดโปรแกรมแม่แบบระบบสารสนเทศสถานศึกษา (Google Apps Script) โดยวิธีเฉพาะเจาะจง

เรียน  ผู้อำนวยการโรงเรียน............................................

๑. ความเป็นมาและเหตุผลความจำเป็น
   ด้วยโรงเรียน............................................ มีความจำเป็นต้องนำระบบเทคโนโลยีสารสนเทศมาช่วยลดภาระงานเอกสารครูตามนโยบาย "เรียนดี มีความสุข" ของกระทรวงศึกษาธิการ และจัดทำฐานข้อมูลเชิงประจักษ์เพื่อรองรับการประเมินคุณภาพภายนอก สมศ. รอบ ๕ (ตัวชี้วัด ๒.๗, ๒.๙, ๓.๓) และการประเมิน ว.PA โดยไม่สร้างภาระงบประมาณผูกพันรายปี และจัดเก็บข้อมูลนักเรียนไว้ใน Google Drive ของโรงเรียนเอง ๑๐๐% ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. ๒๕๖๒ (PDPA)

๒. รายละเอียดพัสดุและงบประมาณ
   ขอจัดซื้อชุดโปรแกรมแม่แบบระบบสารสนเทศสถานศึกษา (AiAon Tech School License) หมวดค่าวัสดุ (งบดำเนินงาน ราคาต่อชุดไม่เกิน ๒๐,๐๐๐ บาท ตามหนังสือสำนักงบประมาณ ที่ นร ๐๗๐๔/ว ๓๗) จำนวน ๑ ชุด เป็นเงิน .......................... บาท (เลือกแพ็กเกจ: 2,900 / 4,900 / 9,900 บาท) โดยเบิกจ่ายจากเงินอุดหนุนรายหัว (รายการค่าจัดการเรียนการสอน) ประจำปีงบประมาณ ๒๕๗๐

๓. วิธีจัดซื้อและผู้ตรวจรับพัสดุ
   ดำเนินการจัดซื้อโดยวิธีเฉพาะเจาะจง ตาม พ.ร.บ.การจัดซื้อจัดจ้างฯ พ.ศ. ๒๕๖๐ มาตรา ๕๖ (๒) (ข) ประกอบระเบียบฯ ข้อ ๗๙ วรรคหนึ่ง (กรณีวงเงินต่ำกว่า ๕,๐๐๐ บาท ได้รับยกเว้นไม่ต้องบันทึกข้อมูลในระบบ e-GP ตามหนังสือกรมบัญชีกลาง ที่ กค ๐๔๐๕.๔/ว ๓๒๒) และขอแต่งตั้ง นาย/นาง/นางสาว............................................ เป็นผู้ตรวจรับพัสดุ (๑ คน ตามกฎกระทรวงฯ ข้อ ๕)

จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ

                                          ลงชื่อ............................................
                                             (............................................)
                                               เจ้าหน้าที่ / ผู้เสนอโครงการ`,
  },
  tor: {
    label: "2. ขอบเขตงาน (TOR ย่อ 1 หน้า)",
    subtitle: "สเปกเทคนิคพร้อมแนบรายงานขอซื้อ — ตอบโจทย์ สมศ. รอบ 5 + ว.PA + PDPA 100%",
    content: `ขอบเขตของงาน (TOR ย่อ)
การจัดซื้อชุดโปรแกรมแม่แบบระบบสารสนเทศสถานศึกษา (Google Apps Script / Google Sheets)

๑. วัตถุประสงค์
   เพื่อจัดหาชุดโปรแกรมสำเร็จรูปสำหรับงานบริหารวิชาการ กิจการนักเรียน และบริหารทั่วไปของสถานศึกษา โดยซื้อขาดครั้งเดียว ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือนหรือรายปี

๒. คุณลักษณะเฉพาะ (Specification)
   ๒.๑ พัฒนาบนโครงสร้าง Google Apps Script & Google Sheets ทำงานผ่านเว็บเบราว์เซอร์ได้ทั้งคอมพิวเตอร์ แท็บเล็ต และสมาร์ตโฟน
   ๒.๒ จัดเก็บฐานข้อมูลและไฟล์เอกสารทั้งหมด ๑๐๐% ภายใต้ Google Drive / Google Workspace ของสถานศึกษาเท่านั้น ผู้ขายไม่มีสิทธิ์เข้าถึงหรือจัดเก็บข้อมูลนักเรียน (สอดคล้อง พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. ๒๕๖๒ มาตรา ๒๖ และ ๓๗)
   ๒.๓ รองรับการส่งออกรายงานสรุปเป็น PDF / Google Sheets เพื่อใช้ประกอบรายงาน SAR, การประกันคุณภาพภายนอก สมศ. รอบ ๕ และหลักฐานการประเมิน ว.PA
   ๒.๔ แนบคู่มือการติดตั้งภาษาไทยแบบ Step-by-Step และข้อมูลตัวอย่าง (Demo Data) พร้อมบริการให้คำปรึกษาหลังส่งมอบ

๓. กำหนดส่งมอบงานและเงื่อนไขการตรวจรับ
   - ส่งมอบไฟล์ซอร์สโค้ด Clean UTF-8 (.ZIP) พร้อมลิงก์ดาวน์โหลดและคู่มือติดตั้งภายใน ๑–๓ วันทำการนับจากวันสั่งซื้อ
   - ผู้ตรวจรับพัสดุ (๑ คน) ตรวจสอบความครบถ้วนของไฟล์และทดลองเปิดใช้งานระบบบน Google Drive ของสถานศึกษา

๔. วงเงินงบประมาณ (หมวดค่าวัสดุ งบดำเนินงาน — ไม่เกิน ๒๐,๐๐๐ บาท/ชุด)
   - แพ็กเกจ Starter School (๓ ระบบเลือกได้): ๒,๙๐๐ บาท (ยกเว้น e-GP)
   - แพ็กเกจ Pro School (๖ ระบบ + VIP Setup ๑ ระบบ): ๔,๙๐๐ บาท (ยกเว้น e-GP)
   - แพ็กเกจ All-in-One School License (ครบคลังระบบโรงเรียน + Executive Portal): ๙,๙๐๐ บาท (ไม่ต้องหัก ณ ที่จ่าย ๑% กรณีบุคคลธรรมดา ม.๕๐(๔))`,
  },
  quotation: {
    label: "3. โครงสร้างใบเสนอราคา & เช็กลิสต์พัสดุ",
    subtitle: "ผู้ขายบุคคลธรรมดา (นายจิรวัฒน์ เดชเส้ง — AiAon Tech) ออกเอกสารลงนามจริงให้ฟรีผ่าน LINE OA",
    content: `ใบเสนอราคา (QUOTATION — ตัวอย่างโครงสร้าง)
ผู้ขาย: นายจิรวัฒน์ เดชเส้ง (AiAon Tech — ไอทีง่ายๆ สไตล์ iAon)
LINE OA: @deu6776s | เว็บไซต์: https://www.aiaon.tech

รายการแพ็กเกจเหมาโรงเรียน (School License — จ่ายครั้งเดียว ไม่มีค่ารายปี):
1. [B2B-START] แพ็กเกจ Starter School (เลือกได้ 3 ระบบโรงเรียน GAS) — 2,900 บาท (ต่ำกว่า 5,000฿ ยกเว้น e-GP)
2. [B2B-PRO]   แพ็กเกจ Pro School (เลือกได้ 6 ระบบ + VIP Setup 1 ระบบ) — 4,900 บาท (ต่ำกว่า 5,000฿ ยกเว้น e-GP)
3. [B2B-ALL]   แพ็กเกจ All-in-One School License (ครบคลังระบบโรงเรียน + คู่มือ) — 9,900 บาท (ต่ำกว่า 10,000฿ ไม่ต้องหัก ณ ที่จ่าย 1% ม.50(4))

เอกสารที่ AiAon Tech ออกและจัดส่งให้ฝ่ายพัสดุครบชุด:
✓ ใบเสนอราคาลงนามจริง (ระบุชื่อโรงเรียนและรายการตามที่แจ้ง)
✓ สำเนาบัตรประจำตัวประชาชน (รับรองสำเนาถูกต้อง)
✓ สำเนาหน้าสมุดบัญชีธนาคาร (ชื่อตรงกับผู้ขาย: นายจิรวัฒน์ เดชเส้ง)
✓ ใบส่งมอบงาน / ใบเสร็จรับเงินบุคคลธรรมดา (ครบ 5 องค์ประกอบตามระเบียบฯ ข้อ 46)

หมายเหตุ: กรณีโรงเรียนต้องการใบเสนอราคาลงนามจริงในชื่อสถานศึกษา สามารถทัก LINE OA @deu6776s แจ้งชื่อโรงเรียน + แพ็กเกจที่ต้องการ เพื่อให้ครูอ้นจัดส่งไฟล์ PDF ลงนามจริงให้ทันทีครับ`,
  },
};

export function B2bSchoolChampionKit() {
  const [activeTab, setActiveTab] = useState<KitTab>("memo");
  const [copiedTab, setCopiedTab] = useState<KitTab | null>(null);

  const current = KIT_TEMPLATES[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedTab(activeTab);
      setTimeout(() => setCopiedTab(null), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const lineQuoteUrl =
    "https://line.me/R/oaMessage/@deu6776s/?" +
    encodeURIComponent(
      "สวัสดีครับครูอ้น สนใจขอใบเสนอราคาแพ็กเกจเหมาโรงเรียน (B2B School License: 2,900 / 4,900 / 9,900฿) เพื่อนำเสนอ ผอ. / พัสดุโรงเรียนครับ"
    );

  return (
    <section
      id="b2b-school-kit"
      className="mt-16 rounded-3xl border border-blue-200/80 bg-gradient-to-br from-slate-50 via-white to-blue-50/60 p-6 shadow-sm sm:p-8 lg:p-10"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <Building2 className="h-3.5 w-3.5" />
            B2B SCHOOL CHAMPION KIT • ระเบียบพัสดุ สพฐ. 2568–2570
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            ชุดเอกสารขอซื้อเสนอ ผอ. &amp; ฝ่ายพัสดุ (เบิกงบโรงเรียนได้ 100%)
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            ออกแบบราคาและเอกสารให้ตรง <strong>3 เพดานกฎหมายกรมบัญชีกลาง &amp; สำนักงบประมาณ</strong>{" "}
            เพื่อลดภาระงานครูพัสดุและให้ ผอ. อนุมัติได้อย่างสบายใจ ไม่มีค่าเช่ารายปี ข้อมูลเก็บใน Google Drive โรงเรียน 100%
          </p>
        </div>

        <a
          href={lineQuoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <MessageCircle className="h-4 w-4" />
          <span>ขอใบเสนอราคาลงนามจริง (LINE OA)</span>
        </a>
      </div>

      {/* 3 Legal Price Gates */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>เพดาน 1: ต่ำกว่า 5,000฿ (2,900 / 4,900฿)</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            <strong>ยกเว้นไม่ต้องบันทึก e-GP</strong> (หนังสือกรมบัญชีกลาง ที่ กค 0405.4/ว 322)
            จัดซื้อวิธีเฉพาะเจาะจงและเบิกจ่ายภายใน 1 วันทำการได้ทันที
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-700">
            <FileCheck2 className="h-4 w-4" />
            <span>เพดาน 2: ต่ำกว่า 10,000฿ (9,900฿ All-in-One)</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            ผู้ขายบุคคลธรรมดา <strong>ไม่ต้องหักภาษี ณ ที่จ่าย 1%</strong> (ม.50(4)), ไม่ต้องทำสัญญาเป็นหนังสือ
            และแต่งตั้งผู้ตรวจรับพัสดุเพียง <strong>1 คน</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
            <ShieldCheck className="h-4 w-4" />
            <span>เพดาน 3: ไม่เกิน 20,000฿ = ค่าวัสดุ + PDPA</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            จัดเป็น <strong>งบดำเนินงาน (ค่าวัสดุ)</strong> ตาม นร 0704/ว 37 เบิกเงินอุดหนุนรายหัวได้ทันที
            พร้อมข้อมูลใน Google Drive โรงเรียน 100% ปลอดภัยตาม PDPA
          </p>
        </div>
      </div>

      {/* 3 School License Tiers */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[
          {
            sku: "B2B-START",
            name: "Starter School License",
            price: "2,900 ฿",
            badge: "ยกเว้น e-GP • ปิดดีลไวสุด",
            desc: "เลือกได้ 3 ระบบโรงเรียน Google Apps Script + คู่มือติดตั้ง + เอกสารพัสดุครบชุด",
            highlight: false,
          },
          {
            sku: "B2B-PRO",
            name: "Pro School License",
            price: "4,900 ฿",
            badge: "ยอดนิยม • ยกเว้น e-GP",
            desc: "เลือกได้ 6 ระบบโรงเรียน GAS + แถมบริการ VIP Setup ติดตั้งให้ 1 ระบบ + ใบเสนอราคาลงนามจริง",
            highlight: true,
          },
          {
            sku: "B2B-ALL",
            name: "All-in-One School License",
            price: "9,900 ฿",
            badge: "ครบคลัง • ไม่หัก ณ ที่จ่าย 1%",
            desc: "เหมาครบคลังระบบโรงเรียน GAS + หน้า Executive Portal ไว้ทำคลิป One-Take ว.PA & สมศ. รอบ 5",
            highlight: false,
          },
        ].map((tier) => (
          <div
            key={tier.sku}
            className={`flex flex-col justify-between rounded-2xl border p-5 ${
              tier.highlight
                ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/20"
                : "border-slate-200 bg-white"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{tier.sku}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    tier.highlight
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {tier.badge}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900">{tier.name}</h3>
              <div className="mt-1 text-2xl font-black text-blue-700">{tier.price}</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{tier.desc}</p>
            </div>
            <a
              href={
                "https://line.me/R/oaMessage/@deu6776s/?" +
                encodeURIComponent(
                  `สวัสดีครับครูอ้น สนใจขอใบเสนอราคา [${tier.sku}] ${tier.name} (${tier.price}) สำหรับเสนอ ผอ./พัสดุโรงเรียนครับ`
                )
              }
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                tier.highlight
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>ขอใบเสนอราคาชุดนี้</span>
            </a>
          </div>
        ))}
      </div>

      {/* Interactive Copy-Ready Documents */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "memo", icon: FileText, label: KIT_TEMPLATES.memo.label },
                { id: "tor", icon: FileSpreadsheet, label: KIT_TEMPLATES.tor.label },
                { id: "quotation", icon: FileCheck2, label: KIT_TEMPLATES.quotation.label },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition-all hover:bg-blue-100"
          >
            {copiedTab === activeTab ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">คัดลอกข้อความแล้ว!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>คัดลอกไปวางใน Word / Docs</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">{current.subtitle}</p>
        <pre className="mt-3 max-h-[380px] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-prompt text-xs leading-relaxed text-slate-800 sm:text-sm">
          {current.content}
        </pre>
      </div>
    </section>
  );
}
