"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Info,
  MessageCircle,
  Printer,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

type KitTab = "memo" | "tor" | "quotation";
type PackageSku = "B2B-START" | "B2B-PRO" | "B2B-ALL";

interface B2bPackage {
  sku: PackageSku;
  name: string;
  obecItemName: string;
  priceNum: number;
  priceFormatted: string;
  priceThaiText: string;
  badge: string;
  desc: string;
  scopeSummary: string;
  highlight: boolean;
  exemptEgp: boolean;
  exemptWithholdingTax: boolean;
  materialBudgetEligible: boolean;
}

const B2B_PACKAGES: B2bPackage[] = [
  {
    sku: "B2B-START",
    name: "Starter School License",
    obecItemName:
      "ชุดสื่อดิจิทัลและวัสดุการศึกษา: แพ็กเกจ Starter School License (เลือกได้ 3 ระบบโรงเรียน Google Apps Script)",
    priceNum: 2900,
    priceFormatted: "2,900 ฿",
    priceThaiText: "สองพันเก้าร้อยบาทถ้วน",
    badge: "ยกเว้น e-GP • ปิดดีลไวสุด",
    desc: "เลือกได้ 3 ระบบโรงเรียน Google Apps Script + คู่มือติดตั้ง + เอกสารพัสดุครบชุด",
    scopeSummary: "เลือกได้ 3 ระบบโรงเรียน Google Apps Script พร้อมคู่มือติดตั้งภาษาไทยและข้อมูลตัวอย่าง",
    highlight: false,
    exemptEgp: true,
    exemptWithholdingTax: true,
    materialBudgetEligible: true,
  },
  {
    sku: "B2B-PRO",
    name: "Pro School License",
    obecItemName:
      "ชุดสื่อดิจิทัลและวัสดุการศึกษา: แพ็กเกจ Pro School License (เลือกได้ 6 ระบบโรงเรียน Google Apps Script + บริการติดตั้งตั้งค่าเริ่มต้น 1 ระบบ)",
    priceNum: 4900,
    priceFormatted: "4,900 ฿",
    priceThaiText: "สี่พันเก้าร้อยบาทถ้วน",
    badge: "ยอดนิยม • ยกเว้น e-GP",
    desc: "เลือกได้ 6 ระบบโรงเรียน GAS + แถมบริการ VIP Setup ติดตั้งให้ 1 ระบบ + ใบเสนอราคาลงนามจริง",
    scopeSummary:
      "เลือกได้ 6 ระบบโรงเรียน Google Apps Script พร้อมบริการตั้งค่าเริ่มต้น (VIP Setup) 1 ระบบและคู่มือติดตั้งภาษาไทย",
    highlight: true,
    exemptEgp: true,
    exemptWithholdingTax: true,
    materialBudgetEligible: true,
  },
  {
    sku: "B2B-ALL",
    name: "All-in-One School License",
    obecItemName:
      "ชุดสื่อดิจิทัลและวัสดุการศึกษา: แพ็กเกจ All-in-One School License (ครบคลังระบบโรงเรียน Google Apps Script + Executive Portal)",
    priceNum: 9900,
    priceFormatted: "9,900 ฿",
    priceThaiText: "เก้าพันเก้าร้อยบาทถ้วน",
    badge: "ครบคลัง • ไม่หัก ณ ที่จ่าย 1%",
    desc: "เหมาครบคลังระบบโรงเรียน GAS + หน้า Executive Portal ไว้ทำคลิป One-Take ว.PA & สมศ. รอบ 5",
    scopeSummary:
      "ครบคลังระบบโรงเรียน Google Apps Script พร้อมหน้า Executive Portal รองรับการประเมิน ว.PA และ สมศ. รอบ 5",
    highlight: false,
    exemptEgp: false,
    exemptWithholdingTax: true,
    materialBudgetEligible: true,
  },
];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildDocuments(
  schoolInput: string,
  proposerInput: string,
  pkg: B2bPackage
): Record<KitTab, { label: string; subtitle: string; docTitle: string; content: string }> {
  const schoolName = schoolInput.trim() || "โรงเรียน............................................";
  const proposer =
    proposerInput.trim() || "กลุ่มงานบริหารวิชาการ / งานเทคโนโลยีสารสนเทศ";
  const priceNumber = pkg.priceNum.toLocaleString("th-TH");
  const buddhistYear = new Date().getFullYear() + 543;

  const egpSentence = pkg.exemptEgp
    ? `ทั้งนี้ เนื่องจากมีวงเงินจัดซื้อต่ำกว่า 5,000 บาท จึงได้รับยกเว้นไม่ต้องบันทึกข้อมูลในระบบการจัดซื้อจัดจ้างภาครัฐ (e-GP) ตามหนังสือกรมบัญชีกลาง ด่วนที่สุด ที่ กค 0405.4/ว 322`
    : `ทั้งนี้ ดำเนินการบันทึกข้อมูลในระบบ e-GP วิธีเฉพาะเจาะจง โดยวงเงินต่ำกว่า 10,000 บาท ไม่ต้องทำสัญญาเป็นหนังสือ และผู้ขายบุคคลธรรมดาได้รับยกเว้นไม่ต้องหักภาษี ณ ที่จ่าย 1% ตามมาตรา 50(4) แห่งประมวลรัษฎากร`;

  return {
    memo: {
      label: "1. ร่างบันทึกขอซื้อข้อ 22",
      subtitle:
        "ตามระเบียบกระทรวงการคลังฯ พ.ศ. 2560 ข้อ 22 และข้อ 79 วรรคหนึ่ง (วิธีเฉพาะเจาะจง)",
      docTitle: `บันทึกข้อความขอซื้อข้อ 22 - ${schoolName} (${pkg.sku})`,
      content: `บันทึกข้อความ
ส่วนราชการ  ${proposer}  ${schoolName}
ที่ ........................................                    วันที่ ........ เดือน .................... พ.ศ. ${buddhistYear}
เรื่อง  ขอความเห็นชอบจัดซื้อ${pkg.obecItemName} โดยวิธีเฉพาะเจาะจง

เรียน  ผู้อำนวยการ${schoolName}

๑. ความเป็นมาและเหตุผลความจำเป็น
   ด้วย ${proposer} ${schoolName} มีความจำเป็นต้องนำสื่อดิจิทัลและระบบสารสนเทศสถานศึกษามาช่วยลดภาระงานเอกสารครูตามนโยบาย "เรียนดี มีความสุข" ของกระทรวงศึกษาธิการ และจัดทำฐานข้อมูลเชิงประจักษ์เพื่อรองรับการประเมินคุณภาพภายนอก สมศ. รอบ ๕ (ตัวชี้วัด ๒.๗, ๒.๙, ๓.๓) และการประเมิน ว.PA โดยซื้อขาดครั้งเดียวไม่สร้างภาระงบประมาณผูกพันรายปี และจัดเก็บข้อมูลนักเรียนไว้ใน Google Drive ของสถานศึกษาเอง ๑๐๐% ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. ๒๕๖๒ (PDPA)

๒. รายละเอียดพัสดุและงบประมาณ
   ขออนุมัติจัดซื้อ "${pkg.obecItemName}" [${pkg.sku}] หมวดค่าวัสดุ (งบดำเนินงาน ราคาต่อชุดไม่เกิน 20,000 บาท ตามหนังสือสำนักงบประมาณ ที่ นร 0704/ว 37) จำนวน 1 ชุด เป็นเงิน ${priceNumber} บาท (${pkg.priceThaiText}) โดยเบิกจ่ายจากเงินอุดหนุนรายหัว (รายการค่าจัดการเรียนการสอน) ประจำปีงบประมาณ ${buddhistYear}

๓. วิธีจัดซื้อและผู้ตรวจรับพัสดุ
   ดำเนินการจัดซื้อโดยวิธีเฉพาะเจาะจง ตาม พ.ร.บ.การจัดซื้อจัดจ้างฯ พ.ศ. 2560 มาตรา 56 (2) (ข) ประกอบระเบียบกระทรวงการคลังฯ ข้อ 22 และข้อ 79 วรรคหนึ่ง ${egpSentence} และขอแต่งตั้งผู้ตรวจรับพัสดุจำนวน 1 คน ตามกฎกระทรวงฯ ข้อ 5

จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ

                                          ลงชื่อ............................................
                                             (${proposerInput.trim() || "............................................"})
                                               ผู้เสนอขอซื้อ / เจ้าหน้าที่โครงการ`,
    },
    tor: {
      label: "2. ขอบเขตงาน (TOR ย่อ 1 หน้า)",
      subtitle:
        "สเปกเทคนิคพร้อมแนบรายงานขอซื้อ — ตอบโจทย์ สมศ. รอบ 5 + ว.PA + PDPA 100%",
      docTitle: `TOR ย่อ 1 หน้า - ${schoolName} (${pkg.sku})`,
      content: `ขอบเขตของงาน (TOR ย่อ 1 หน้า)
หน่วยงาน: ${proposer} ${schoolName}
รายการจัดซื้อ: ${pkg.obecItemName} [${pkg.sku}]

๑. วัตถุประสงค์
   เพื่อจัดหาชุดสื่อดิจิทัลและวัสดุการศึกษาสำเร็จรูปสำหรับงานบริหารวิชาการ กิจการนักเรียน และบริหารทั่วไปของ ${schoolName} โดยซื้อขาดครั้งเดียว ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือนหรือรายปี

๒. คุณลักษณะเฉพาะ (Specification)
   ๒.๑ ขอบเขตชุดที่จัดซื้อ: ${pkg.scopeSummary}
   ๒.๒ พัฒนาบนโครงสร้าง Google Apps Script & Google Sheets ทำงานผ่านเว็บเบราว์เซอร์ได้ทั้งคอมพิวเตอร์ แท็บเล็ต และสมาร์ตโฟน
   ๒.๓ จัดเก็บฐานข้อมูลและไฟล์เอกสารทั้งหมด 100% ภายใต้ Google Drive / Google Workspace ของ ${schoolName} เท่านั้น ผู้ขายไม่มีสิทธิ์เข้าถึงหรือจัดเก็บข้อมูลนักเรียน (สอดคล้อง พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 มาตรา 26 และ 37)
   ๒.๔ รองรับการส่งออกรายงานสรุปเป็น PDF / Google Sheets เพื่อใช้ประกอบรายงาน SAR, การประกันคุณภาพภายนอก สมศ. รอบ 5 และหลักฐานการประเมิน ว.PA
   ๒.๕ แนบคู่มือการติดตั้งภาษาไทยแบบ Step-by-Step และข้อมูลตัวอย่าง (Demo Data) พร้อมบริการให้คำปรึกษาหลังส่งมอบ

๓. กำหนดส่งมอบงานและเงื่อนไขการตรวจรับ
   - ส่งมอบไฟล์ซอร์สโค้ด Clean UTF-8 (.ZIP) พร้อมลิงก์ดาวน์โหลดและคู่มือติดตั้งภายใน 1–3 วันทำการนับจากวันสั่งซื้อ
   - ผู้ตรวจรับพัสดุ (1 คน) ตรวจสอบความครบถ้วนของไฟล์และทดลองเปิดใช้งานระบบบน Google Drive ของสถานศึกษา

๔. วงเงินงบประมาณ (หมวดค่าวัสดุ งบดำเนินงาน — ไม่เกิน 20,000 บาท/ชุด ตาม นร 0704/ว 37)
   - รายการที่เลือก: [${pkg.sku}] ${pkg.name}
   - วงเงินรวมทั้งสิ้น: ${priceNumber} บาท (${pkg.priceThaiText})
   - สถานะเกณฑ์พัสดุ: ${
     pkg.exemptEgp
       ? "ต่ำกว่า 5,000 บาท ยกเว้น e-GP (กค 0405.4/ว 322) และไม่หักภาษี ณ ที่จ่าย 1% (ม.50(4))"
       : "ต่ำกว่า 10,000 บาท ไม่หักภาษี ณ ที่จ่าย 1% (ม.50(4)) และไม่ต้องทำสัญญาเป็นหนังสือ"
   }`,
    },
    quotation: {
      label: "3. ใบเสนอราคาอย่างย่อ",
      subtitle:
        "ผู้ขายบุคคลธรรมดา (นายจิรวัฒน์ เดชเส้ง — AiAon Tech) ออกใบเสนอราคาลงนามจริงให้ฟรีผ่าน LINE OA",
      docTitle: `ใบเสนอราคาอย่างย่อ - ${schoolName} (${pkg.sku})`,
      content: `ใบเสนอราคาอย่างย่อ (QUOTATION SUMMARY)
ผู้ขาย: นายจิรวัฒน์ เดชเส้ง (AiAon Tech — ไอทีง่ายๆ สไตล์ iAon)
LINE OA: @deu6776s | เว็บไซต์: https://www.aiaon.tech
----------------------------------------------------------------------
เรียน: ผู้อำนวยการ / ฝ่ายพัสดุ ${schoolName}
ผู้ประสานงาน: ${proposer}
วันที่ออกเอกสาร: ........ เดือน .................... พ.ศ. ${buddhistYear}
ยืนราคา: 30 วัน นับจากวันที่เสนอราคา

รายการที่เสนอราคา:
1. ${pkg.obecItemName}
   รหัสอ้างอิง: ${pkg.sku} | จำนวน: 1 ชุด
   รายละเอียด: ${pkg.scopeSummary}
   ราคาต่อหน่วย: ${priceNumber} บาท
   รวมเป็นเงินทั้งสิ้น: ${priceNumber} บาท (${pkg.priceThaiText})

สรุปเกณฑ์การจัดซื้อจัดจ้างภาครัฐ (สพฐ.):
- หมวดงบประมาณ: งบดำเนินงาน (ค่าวัสดุ — ไม่เกิน 20,000 บาท/ชุด ตาม นร 0704/ว 37)
- เกณฑ์ e-GP: ${
        pkg.exemptEgp
          ? "วงเงินต่ำกว่า 5,000 บาท ได้รับยกเว้นไม่ต้องบันทึก e-GP (กค 0405.4/ว 322)"
          : "วงเงิน 5,000–9,999 บาท บันทึก e-GP วิธีเฉพาะเจาะจง (ไม่ต้องทำสัญญาเป็นหนังสือ)"
      }
- เกณฑ์ภาษีหัก ณ ที่จ่าย: วงเงินต่ำกว่า 10,000 บาท ผู้ขายบุคคลธรรมดา ไม่ต้องหักภาษี ณ ที่จ่าย 1% (ม.50(4))

เอกสารประกอบเบิกจ่ายที่ AiAon Tech จัดส่งให้ฝ่ายพัสดุครบชุด:
✓ ใบเสนอราคาลงนามจริง (ระบุชื่อ ${schoolName} และรายการตามที่แจ้ง)
✓ สำเนาบัตรประจำตัวประชาชน (รับรองสำเนาถูกต้อง)
✓ สำเนาหน้าสมุดบัญชีธนาคาร (ชื่อตรงกับผู้ขาย: นายจิรวัฒน์ เดชเส้ง)
✓ ใบส่งมอบงาน / ใบเสร็จรับเงินบุคคลธรรมดา (ครบ 5 องค์ประกอบตามระเบียบฯ ข้อ 46)

หมายเหตุ: กรณีต้องการไฟล์ PDF ใบเสนอราคาลงนามจริงเพื่อแนบแฟ้มพัสดุ กรุณาทัก LINE OA @deu6776s แจ้งชื่อ "${schoolName}" และรหัสแพ็กเกจ "${pkg.sku}" เพื่อรับไฟล์ PDF ลงนามจริงได้ทันทีครับ`,
    },
  };
}

export function B2bSchoolChampionKit() {
  const [schoolName, setSchoolName] = useState("");
  const [proposerName, setProposerName] = useState("");
  const [selectedSku, setSelectedSku] = useState<PackageSku>("B2B-PRO");
  const [activeTab, setActiveTab] = useState<KitTab>("memo");
  const [copiedTab, setCopiedTab] = useState<KitTab | null>(null);

  const selectedPkg = useMemo(
    () => B2B_PACKAGES.find((p) => p.sku === selectedSku) ?? B2B_PACKAGES[1],
    [selectedSku]
  );

  const docs = useMemo(
    () => buildDocuments(schoolName, proposerName, selectedPkg),
    [schoolName, proposerName, selectedPkg]
  );

  const current = docs[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedTab(activeTab);
      setTimeout(() => setCopiedTab(null), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handlePrintPdf = () => {
    const printWin = window.open("", "_blank", "width=900,height=1100");
    if (!printWin) return;

    const escapedTitle = escapeHtml(current.docTitle);
    const escapedBody = escapeHtml(current.content);

    printWin.document.open();
    printWin.document.write(`<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>${escapedTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 20mm 20mm 25mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: "TH SarabunPSK", "Sarabun", sans-serif;
      font-size: 16pt;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page-wrap {
      max-width: 210mm;
      margin: 0 auto;
      padding: 16px 20px;
    }
    .doc-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 8px;
      margin-bottom: 16px;
      font-size: 11pt;
      color: #475569;
    }
    .doc-body {
      white-space: pre-wrap;
      word-break: break-word;
      font-family: "TH SarabunPSK", "Sarabun", sans-serif;
      font-size: 16pt;
      line-height: 1.5;
      margin: 0;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: "Sarabun", sans-serif;
      font-size: 13px;
    }
    .print-btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 16px;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }
    @media print {
      .no-print-bar { display: none; }
      .page-wrap { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <span>เอกสารเตรียมพิมพ์ A4 • เลือก "Save as PDF" เพื่อบันทึกเป็นไฟล์ PDF</span>
    <button class="print-btn" onclick="window.print()">พิมพ์ / บันทึก PDF</button>
  </div>
  <div class="page-wrap">
    <div class="doc-meta">
      <span>AiAon Tech • B2B School Champion Kit</span>
      <span>${escapedTitle}</span>
    </div>
    <pre class="doc-body">${escapedBody}</pre>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`);
    printWin.document.close();
  };

  const lineQuoteUrl =
    "https://line.me/R/oaMessage/@deu6776s/?" +
    encodeURIComponent(
      `สวัสดีครับครูอ้น สนใจขอใบเสนอราคาลงนามจริง [${selectedPkg.sku}] ${selectedPkg.name} (${selectedPkg.priceFormatted})${
        schoolName.trim() ? ` สำหรับ ${schoolName.trim()}` : ""
      }${proposerName.trim() ? ` (ผู้ประสานงาน: ${proposerName.trim()})` : ""} เพื่อนำเสนอ ผอ./พัสดุโรงเรียนครับ`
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
        <div className="rounded-2xl border border-amber-200/90 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
            <CheckCircle2 className="h-4 w-4 text-amber-600" />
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
        {B2B_PACKAGES.map((tier) => {
          const isSelected = selectedSku === tier.sku;
          return (
            <div
              key={tier.sku}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                isSelected
                  ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                  : tier.highlight
                  ? "border-blue-300 bg-white"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{tier.sku}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isSelected || tier.highlight
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {tier.badge}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-slate-900">{tier.name}</h3>
                <div className="mt-1 text-2xl font-black text-blue-700">{tier.priceFormatted}</div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{tier.desc}</p>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSku(tier.sku)}
                  className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>กำลังสร้างเอกสารชุดนี้</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-3.5 w-3.5" />
                      <span>เลือกชุดนี้สร้างเอกสารด้านล่าง</span>
                    </>
                  )}
                </button>
                <a
                  href={
                    "https://line.me/R/oaMessage/@deu6776s/?" +
                    encodeURIComponent(
                      `สวัสดีครับครูอ้น สนใจขอใบเสนอราคา [${tier.sku}] ${tier.name} (${tier.priceFormatted})${
                        schoolName.trim() ? ` สำหรับ ${schoolName.trim()}` : ""
                      } สำหรับเสนอ ผอ./พัสดุโรงเรียนครับ`
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  <span>ขอใบเสนอราคาลงนามจริง</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive B2B OBEC Quote & Document Generator Form */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-6">
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
              กรอกชื่อโรงเรียนเพื่อสร้างเอกสารขอซื้ออัตโนมัติ (พร้อมพิมพ์ A4)
            </h3>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 border border-amber-200">
              ข้อมูลประมวลผลในเครื่อง 100% ไม่เก็บลงเซิร์ฟเวอร์
            </span>
          </div>
          <p className="text-xs text-slate-500">
            พิมพ์ชื่อโรงเรียนและผู้เสนอขอซื้อ เอกสารทั้ง 3 ฉบับด้านล่างจะเติมชื่อโรงเรียน วงเงิน และข้อกฎหมาย สพฐ. ให้ทันที
          </p>
        </div>

        {/* Form Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="b2b-school-name"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <Building2 className="h-3.5 w-3.5 text-blue-600" />
              <span>ชื่อโรงเรียน / สถานศึกษา</span>
            </label>
            <input
              id="b2b-school-name"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="เช่น โรงเรียนหาดใหญ่วิทยาลัย"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="b2b-proposer-name"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <UserCheck className="h-3.5 w-3.5 text-blue-600" />
              <span>ชื่อผู้เสนอขอซื้อ / กลุ่มสาระ</span>
            </label>
            <input
              id="b2b-proposer-name"
              type="text"
              value={proposerName}
              onChange={(e) => setProposerName(e.target.value)}
              placeholder="เช่น ครูสมชาย ใจดี / กลุ่มสาระฯ วิทยาศาสตร์"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="b2b-package-select"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <FileCheck2 className="h-3.5 w-3.5 text-blue-600" />
              <span>เลือกแพ็กเกจเหมาโรงเรียน</span>
            </label>
            <select
              id="b2b-package-select"
              value={selectedSku}
              onChange={(e) => setSelectedSku(e.target.value as PackageSku)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {B2B_PACKAGES.map((pkg) => (
                <option key={pkg.sku} value={pkg.sku}>
                  {pkg.sku} — {pkg.name} ({pkg.priceFormatted})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Auto-Calculated Legal Compliance Badge Strip */}
        <div className="mt-4 rounded-xl border border-blue-200/80 bg-blue-50/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800">
              สถานะสิทธิประโยชน์ตามระเบียบพัสดุสำหรับ{" "}
              <span className="text-blue-700">
                {selectedPkg.sku} ({selectedPkg.priceFormatted})
              </span>
              :
            </span>
            <span className="font-mono text-[11px] font-bold text-slate-500">
              ชื่อรายการ OBEC-Safe: ชุดสื่อดิจิทัลและวัสดุการศึกษา
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {selectedPkg.exemptEgp ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300 bg-white px-3 py-1 text-xs font-bold text-blue-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                ยกเว้น e-GP (ต่ำกว่า 5,000฿ • กค 0405.4/ว 322)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-bold text-amber-800">
                <Info className="h-3.5 w-3.5 text-amber-600" />
                บันทึก e-GP วิธีเฉพาะเจาะจง (ไม่ต้องทำสัญญาเป็นหนังสือ)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
              ไม่หักภาษี ณ ที่จ่าย 1% (ต่ำกว่า 10,000฿ • ม.50(4))
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-slate-700" />
              เบิกหมวดค่าวัสดุได้ (≤ 20,000฿ • นร 0704/ว 37)
            </span>
          </div>
        </div>

        {/* Document Tabs + Copy / Print PDF Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "memo", icon: FileText, label: docs.memo.label },
                { id: "tor", icon: FileSpreadsheet, label: docs.tor.label },
                { id: "quotation", icon: FileCheck2, label: docs.quotation.label },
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition-all hover:bg-blue-100"
            >
              {copiedTab === activeTab ? (
                <>
                  <Check className="h-3.5 w-3.5 text-blue-700" />
                  <span>คัดลอกข้อความแล้ว!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอก (1-Click Copy)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-blue-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>พิมพ์ / บันทึกเป็น PDF (A4)</span>
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">{current.subtitle}</p>
        <pre className="mt-3 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-prompt text-xs leading-relaxed text-slate-800 sm:text-sm">
          {current.content}
        </pre>
      </div>
    </section>
  );
}
