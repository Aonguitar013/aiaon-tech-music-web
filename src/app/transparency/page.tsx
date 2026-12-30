import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileCheck2,
  MessageCircleWarning,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { EXAM_ARENAS_CATALOG } from "@/data/examArenasCatalog";
import { getLineOrderUrl, LINE_OA_ID } from "@/lib/line";

export const metadata: Metadata = {
  title: "ความโปร่งใส & ที่มาข้อสอบ (Transparency & Standards) | AiAon Tech",
  description:
    "นโยบายความโปร่งใส 100% ของ AiAon Tech โดยครูอ้น — จุดยืน EdTech Builder อิสระ, ที่มาแนวข้อสอบจำลอง Mock Exam, กระบวนการ AI Human-in-the-Loop, โมเดล Freemium ตรงปก และช่องทางแจ้งทักท้วง/อัปเดตกฎหมาย",
  alternates: {
    canonical: "https://www.aiaon.tech/transparency",
  },
  openGraph: {
    title: "ความโปร่งใส & มาตรฐานสนามซ้อมสอบ 100% | AiAon Tech",
    description:
      "เปิดเผยทุกขั้นตอนอย่างตรงไปตรงมา: จุดยืน EdTech Builder, ที่มาข้อสอบจำลอง 4 มิติ, AI Human-in-the-Loop, โมเดล Freemium ตรงปก และช่องทางทักท้วง LINE OA @deu6776s",
    url: "https://www.aiaon.tech/transparency",
    siteName: "AiAon Tech Ecosystem",
    locale: "th_TH",
    type: "website",
  },
};

export default function TransparencyPage() {
  const totalArenas = EXAM_ARENAS_CATALOG.length;
  const totalQuestions = EXAM_ARENAS_CATALOG.reduce(
    (sum, arena) => sum + arena.questionCount,
    0
  );
  const min30DayPrice = Math.min(
    ...EXAM_ARENAS_CATALOG.map((arena) => arena.pricing.days30)
  );
  const max30DayPrice = Math.max(
    ...EXAM_ARENAS_CATALOG.map((arena) => arena.pricing.days30)
  );

  const reportCorrectionUrl = getLineOrderUrl(
    "สวัสดีครับครูอ้น ขอแจ้งทักท้วงข้อสอบ / เสนออัปเดตกฎหมาย จากหน้า aiaon.tech/transparency ครับ\n📌 สนามสอบ:\n📌 ข้อที่ / หัวข้อ:\n📌 รายละเอียดที่พบ:"
  );

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "ความโปร่งใส & ที่มาข้อสอบ (Transparency & Standards) | AiAon Tech",
    url: "https://www.aiaon.tech/transparency",
    description:
      "นโยบายความโปร่งใสของ AiAon Tech เกี่ยวกับจุดยืน EdTech Builder, ที่มาข้อสอบจำลอง, AI Human-in-the-Loop, โมเดล Freemium และช่องทางแจ้งทักท้วง",
    inLanguage: "th-TH",
    publisher: {
      "@type": "Organization",
      name: "AiAon Tech",
      url: "https://www.aiaon.tech",
    },
  };

  return (
    <PillarThemeWrapper pillar="about">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />

      <div className="w-full relative overflow-hidden min-h-screen pb-24 font-prompt text-[#1E293B]">
        <div className="max-w-4xl mx-auto px-4 pt-10 md:pt-14 relative z-10">
          {/* Navigation Breadcrumb */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                กลับหน้าหลัก
              </Link>
              <Link
                href="/arenas"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                ไปหน้ารวมสนามสอบ ({totalArenas} สนาม)
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link
                href="/terms#exam-arenas"
                className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-[#BFDBFE] transition"
              >
                เงื่อนไขการใช้งาน
              </Link>
              <Link
                href="/privacy"
                className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-[#BFDBFE] transition"
              >
                PDPA
              </Link>
              <Link
                href="/refund"
                className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-[#BFDBFE] transition"
              >
                นโยบายคืนเงิน
              </Link>
            </div>
          </div>

          {/* Page Header */}
          <header className="mb-10 border-b border-[#E2E8F0] pb-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              AiAon Tech Public Transparency Charter • โปร่งใส 100%
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F172A] leading-tight">
              ความโปร่งใส &amp; มาตรฐานสนามซ้อมสอบ AiAon Tech
            </h1>

            <p className="text-[#475569] text-sm md:text-base leading-relaxed max-w-3xl">
              หน้านี้จัดทำขึ้นเพื่อให้ผู้เข้าสอบ ผู้ปกครอง และเพื่อนครูทุกคนตรวจสอบได้ครบทุกมุมอย่างตรงไปตรงมา — ตั้งแต่เราคือใคร, ข้อสอบจำลองมาจากไหน, ใช้ AI ช่วยตรงส่วนใด, เงื่อนไขทดลองซ้อมฟรีกับแพ็กเกจ PRO เป็นอย่างไร ไปจนถึงช่องทางแจ้งแก้ไขเมื่อพบจุดคลาดเคลื่อนครับ
            </p>

            {/* Quick Summary Trust Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5">
                <div className="text-xs font-semibold text-[#64748B]">สถานะผู้พัฒนา</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5">EdTech อิสระ</div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5">
                <div className="text-xs font-semibold text-[#64748B]">คลังข้อสอบจำลอง</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5 tabular-nums">
                  {totalArenas} สนาม • {totalQuestions.toLocaleString("th-TH")} ข้อ
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5">
                <div className="text-xs font-semibold text-[#64748B]">ทดลองซ้อมฟรี</div>
                <div className="text-sm font-bold text-[#065F46] mt-0.5">
                  15 ข้อ/วัน + OMR 1 ชุด
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5">
                <div className="text-xs font-semibold text-[#64748B]">PRO ไม่อั้น (ไม่ตัดบัตร)</div>
                <div className="text-sm font-bold text-[#1D4ED8] mt-0.5 tabular-nums">
                  เริ่ม {min30DayPrice}฿ / 30 วัน
                </div>
              </div>
            </div>
          </header>

          {/* 5 Transparency Blocks */}
          <div className="space-y-6 text-sm md:text-base leading-relaxed">
            {/* BLOCK 1: EdTech Builder Positioning */}
            <section
              id="edtech-builder"
              className="scroll-mt-24 bg-white p-6 md:p-8 rounded-3xl border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.03)] space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] font-bold text-sm shrink-0">
                  01
                </span>
                <div>
                  <div className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">
                    Independent EdTech Builder
                  </div>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                    <Scale className="w-5 h-5 text-[#2563EB] shrink-0" />
                    จุดยืนผู้พัฒนา: เราคือ &ldquo;EdTech Builder อิสระ&rdquo; ไม่ใช่หน่วยงานจัดสอบ
                  </h2>
                </div>
              </div>

              <p className="text-[#475569]">
                <strong className="text-[#0F172A]">AiAon Tech</strong> พัฒนาโดย{" "}
                <strong className="text-[#0F172A]">ครูอ้น (นายจิรวัฒน์ เดชเส้ง)</strong> ในฐานะครูผู้สอนและนักพัฒนาเทคโนโลยีการศึกษาอิสระ ที่ตั้งใจสร้างเว็บแอปซ้อมสอบและเครื่องมือช่วยเรียนให้ใช้งานง่าย ราคาจับต้องได้ และตรวจสอบตัวตนผู้พัฒนาได้จริง
              </p>

              <div className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-4 space-y-2 text-xs md:text-sm text-[#475569]">
                <p className="font-bold text-[#0F172A]">ข้อชี้แจงความเป็นอิสระ (Disclaimer):</p>
                <ul className="space-y-1.5">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>
                      แพลตฟอร์มนี้ <strong className="text-[#0F172A]">ไม่มีส่วนเกี่ยวข้อง ไม่ใช่ตัวแทน และไม่ได้รับการรับรอง</strong> จากหน่วยงานจัดสอบหรือสถาบันใดๆ อาทิ สพฐ., ก.ค.ศ., คุรุสภา, สำนักงาน ก.พ., กสถ., สำนักงานตำรวจแห่งชาติ, ก.ล.ต., ธนาคารออมสิน, ทปอ. (TCAS) หรือโรงเรียนต่างๆ
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>
                      การอ้างอิงชื่อสนามสอบหรือขอบเขตเนื้อหา มีวัตถุประสงค์เพื่อระบุเป้าหมายการฝึกซ้อมให้ผู้ใช้งานเลือกสนามได้ตรงความต้องการเท่านั้น
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* BLOCK 2: Mock Exam Sources */}
            <section
              id="mock-exam-source"
              className="scroll-mt-24 bg-white p-6 md:p-8 rounded-3xl border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.03)] space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] font-bold text-sm shrink-0">
                  02
                </span>
                <div>
                  <div className="text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    Mock Exam Origin &amp; 4D Pedagogy
                  </div>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                    <BookOpenCheck className="w-5 h-5 text-[#C2410C] shrink-0" />
                    ที่มาแนวข้อสอบจำลอง (Mock Exam) และเฉลย 4 มิติชี้จุดหลอก
                  </h2>
                </div>
              </div>

              <p className="text-[#475569]">
                คลังข้อสอบทั้ง{" "}
                <strong className="text-[#0F172A]">
                  {totalArenas} สนาม ({totalQuestions.toLocaleString("th-TH")} ข้อ)
                </strong>{" "}
                ในระบบ เป็น <strong className="text-[#0F172A]">ข้อสอบจำลอง (Mock Exam)</strong> ที่จัดทำและเรียบเรียงขึ้นใหม่เพื่อการฝึกฝนทักษะการวิเคราะห์โจทย์และการบริหารเวลาในห้องสอบ
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs md:text-sm">
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                  <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                    แหล่งอ้างอิงในการออกแบบโจทย์
                  </div>
                  <p className="text-[#475569]">
                    อ้างอิงจากกรอบโครงสร้างการสอบสาธารณะ (Test Blueprint), หลักสูตรแกนกลางฯ, พ.ร.บ. และระเบียบราชการฉบับเผยแพร่สาธารณะ รวมถึงแนวทักษะที่ออกสอบซ้ำบ่อยในแต่ละสนาม
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#FDE68A] space-y-1.5">
                  <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                    ไม่ใช่ข้อสอบจริง &amp; ไม่ใช่ข้อสอบรั่ว
                  </div>
                  <p className="text-[#475569]">
                    เราไม่จำหน่ายข้อสอบจริง ไม่รับประกันผลสอบ แต่เน้นฝึกให้เข้าใจแก่นเนื้อหา รู้ทันตัวลวง และจับเวลาฝน OMR 2B ให้ชินมือด้วยระบบ{" "}
                    <strong className="text-[#0F172A]">เฉลย 4 มิติ</strong> (คำตอบที่ถูก • หลักการอ้างอิง • วิเคราะห์จุดหลอก • คีย์เวิร์ดช่วยจำ)
                  </p>
                </div>
              </div>
            </section>

            {/* BLOCK 3: AI Human-in-the-Loop */}
            <section
              id="ai-human-in-the-loop"
              className="scroll-mt-24 bg-white p-6 md:p-8 rounded-3xl border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.03)] space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] font-bold text-sm shrink-0">
                  03
                </span>
                <div>
                  <div className="text-xs font-bold text-[#6D28D9] uppercase tracking-wider">
                    AI Disclosure &amp; Quality Control
                  </div>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-[#6D28D9] shrink-0" />
                    การใช้ AI แบบ Human-in-the-Loop (AI ช่วยผลิต + ครูอ้นตรวจคัดกรอง)
                  </h2>
                </div>
              </div>

              <p className="text-[#475569]">
                เราเปิดเผยอย่างตรงไปตรงมาว่าแพลตฟอร์ม AiAon Tech ใช้เทคโนโลยี AI ร่วมในกระบวนการพัฒนาและการเรียนรู้ เพื่อให้ผู้สอบเข้าถึงเครื่องมือคุณภาพสูงในราคาที่จับต้องได้ โดยแบ่งบทบาทชัดเจนดังนี้:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs md:text-sm">
                <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#DDD6FE] space-y-1.5">
                  <div className="font-bold text-[#5B21B6] flex items-center gap-1.5">
                    <Bot className="w-4 h-4 shrink-0" />
                    ส่วนที่ AI ช่วยทำงาน
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[#475569]">
                    <li>ช่วยร่างโครงโจทย์จำลอง ตัวลวง และจัดรูปแบบเฉลย 4 มิติให้เป็นระบบ</li>
                    <li>ขับเคลื่อนฟีเจอร์ &ldquo;แก๊ง {totalArenas} แมวติวเตอร์ AI&rdquo; สำหรับตอบข้อสงสัยและอธิบายซ้ำตลอด 24 ชม.</li>
                    <li>ช่วยวิเคราะห์จุดอ่อนรายหมวดจากประวัติการซ้อมของผู้ใช้งาน</li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#ECFDF5]/70 border border-[#A7F3D0] space-y-1.5">
                  <div className="font-bold text-[#065F46] flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    ส่วนที่ครูอ้น (Human) กำกับดูแล
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[#475569]">
                    <li>ออกแบบโครงสร้างสนามสอบ เกณฑ์ผ่าน 60%/เกณฑ์เฉพาะสนาม และรูปแบบเฉลย 4 มิติ</li>
                    <li>ตรวจสอบคุณภาพคลังข้อสอบ (Editorial QA) คัดกรองความถูกต้องของเนื้อหาและหลักกฎหมาย</li>
                    <li>รับเรื่องทักท้วงและอัปเดตคลังข้อสอบด้วยตนเองเมื่อกฎหมายหรือระเบียบเปลี่ยนแปลง</li>
                  </ul>
                </div>
              </div>

              <p className="text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl px-4 py-3">
                <strong className="text-[#0F172A]">หมายเหตุความรับผิดชอบ:</strong> คำตอบจากแมวติวเตอร์ AI หรือคลังข้อสอบจำลองอาจมีข้อคลาดเคลื่อนได้ในบางบริบท แนะนำให้ตรวจสอบควบคู่กับกฎหมายหรือประกาศฉบับทางการล่าสุดเสมอ และสามารถกดแจ้งทักท้วงให้ครูอ้นปรับแก้ได้ทันทีในบล็อกที่ 5 ครับ
              </p>
            </section>

            {/* BLOCK 4: Honest Freemium Model */}
            <section
              id="freemium-pricing"
              className="scroll-mt-24 bg-white p-6 md:p-8 rounded-3xl border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.03)] space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] font-bold text-sm shrink-0">
                  04
                </span>
                <div>
                  <div className="text-xs font-bold text-[#065F46] uppercase tracking-wider">
                    Honest Freemium • No Hidden Auto-Renew
                  </div>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#065F46] shrink-0" />
                    โมเดล Freemium ตรงปก 100% — ลองฟรีทุกวันก่อนตัดสินใจ
                  </h2>
                </div>
              </div>

              <p className="text-[#475569]">
                เราไม่โฆษณาเกินจริงว่า &ldquo;ฟรีทั้งหมด 100%&rdquo; แต่บอกสิทธิ์ฟรีและราคาอัปเกรดอย่างชัดเจนตั้งแต่หน้าแรก เพื่อให้ผู้สอบทดลองใช้งานจริงจนมั่นใจก่อนจ่ายเงิน:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm">
                {/* Free Tier */}
                <div className="p-5 rounded-2xl bg-[#ECFDF5]/60 border border-[#A7F3D0] space-y-2.5">
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#065F46] text-white text-xs font-bold">
                    ทดลองซ้อมฟรีทุกวัน (0฿)
                  </div>
                  <ul className="space-y-1.5 text-[#1E293B]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>ล็อกอิน 1 บัญชี เข้าใช้งานได้ครบทั้ง {totalArenas} สนาม</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F172A]">ซ้อมฟรีวันละ 15 ข้อ/วัน</strong> พร้อมอ่านเฉลย 4 มิติชี้จุดหลอกครบทุกข้อที่ทำ
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F172A]">ทดลองสอบจับเวลากระดาษ OMR ฟรี 1 ชุด</strong> ไม่ต้องผูกบัตรเครดิต
                      </span>
                    </li>
                  </ul>
                </div>

                {/* PRO Tier */}
                <div className="p-5 rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] space-y-2.5">
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold">
                    แพ็กเกจ PRO ซ้อมไม่อั้น (เริ่ม {min30DayPrice}฿/30 วัน)
                  </div>
                  <ul className="space-y-1.5 text-[#1E293B]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>
                        แพ็กเกจ 30 วัน ราคา{" "}
                        <strong className="text-[#0F172A] tabular-nums">
                          {min30DayPrice}–{max30DayPrice}฿
                        </strong>{" "}
                        ตามสนามสอบ (หรือเฉลี่ยเพียง{" "}
                        <strong className="text-[#0F172A]">1.1–3.3฿/วัน</strong>{" "}
                        เมื่อเลือกแพ็ก 90 / 365 วัน)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>
                        ชำระครั้งเดียวผ่าน PromptPay / SCB ชื่อบัญชีจริง{" "}
                        <strong className="text-[#0F172A]">นายจิรวัฒน์ เดชเส้ง</strong>{" "}
                        ปลดล็อกอัตโนมัติใน 3 วินาที
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F172A]">ไม่มีการตัดบัตรอัตโนมัติ (No Auto-Renew)</strong> ครบกำหนดแล้วกลับเป็นบัญชีฟรีทันที
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* BLOCK 5: Feedback / Correction / Law Update Channel */}
            <section
              id="report-correction"
              className="scroll-mt-24 bg-[#FAF8F5] p-6 md:p-8 rounded-3xl border-2 border-[#BFDBFE] shadow-[0_10px_28px_rgba(37,99,235,0.06)] space-y-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-[#2563EB] text-white font-bold text-sm shrink-0">
                  05
                </span>
                <div>
                  <div className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                    Open Correction &amp; Law Update Channel
                  </div>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
                    <MessageCircleWarning className="w-5 h-5 text-[#2563EB] shrink-0" />
                    พบข้อสอบคลาดเคลื่อน หรือกฎหมายอัปเดตใหม่? แจ้งทักท้วงได้ทันที
                  </h2>
                </div>
              </div>

              <p className="text-[#475569]">
                เพราะกฎหมาย ระเบียบ และโครงสร้างการสอบมีการปรับปรุงอยู่เสมอ หากคุณพบข้อสอบที่เฉลยไม่ชัดเจน ช้อยส์กำกวม พิมพ์ผิด หรือมี พ.ร.บ./ระเบียบฉบับใหม่ประกาศใช้ สามารถส่งข้อความแจ้งครูอ้นโดยตรงได้ทันทีทาง{" "}
                <strong className="text-[#0F172A]">LINE OA {LINE_OA_ID}</strong>{" "}
                ทุกคำทักท้วงจะถูกนำไปตรวจสอบและอัปเดตลงคลังกลางเพื่อให้ผู้เข้าสอบทุกคนได้ใช้ข้อมูลที่แม่นยำที่สุดร่วมกันครับ
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <a
                  href={reportCorrectionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05B34C] text-[#052E16] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>แจ้งทักท้วง / อัปเดตกฎหมายทาง LINE {LINE_OA_ID}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                <Link
                  href="/arenas"
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>เข้าศูนย์รวม {totalArenas} สนามซ้อมสอบ</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <span>ผู้รับผิดชอบเนื้อหาและระบบ: นายจิรวัฒน์ เดชเส้ง (ครูอ้น • AiAon Tech)</span>
                <div className="flex items-center gap-3 font-semibold">
                  <Link href="/terms#exam-arenas" className="text-[#0F172A] hover:text-[#2563EB] underline underline-offset-2">
                    เงื่อนไขการใช้งาน
                  </Link>
                  <span>•</span>
                  <Link href="/privacy" className="text-[#0F172A] hover:text-[#2563EB] underline underline-offset-2">
                    นโยบาย PDPA
                  </Link>
                  <span>•</span>
                  <Link href="/refund" className="text-[#0F172A] hover:text-[#2563EB] underline underline-offset-2">
                    นโยบายคืนเงิน
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PillarThemeWrapper>
  );
}
