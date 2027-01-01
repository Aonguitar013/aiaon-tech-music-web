import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Cpu,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";

/**
 * Pure Server Component (0 KB Client JS)
 * Phase 2.1: <EcosystemBento /> — 3-Column Bento (1 Card = 1 Concept + Real Tabular Metrics)
 */
export function EcosystemBento() {
  return (
    <section
      aria-labelledby="ecosystem-bento-heading"
      className="py-12 sm:py-16 bg-[#FAF8F5] border-b border-[#E7E2DA]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-xs font-extrabold text-[#1E40AF]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>AIAON ECOSYSTEM AT A GLANCE • ตัวเลขจริงพร้อมใช้งาน</span>
            </span>
            <h2
              id="ecosystem-bento-heading"
              className="font-prompt text-2xl font-black text-[#1C1917] sm:text-3xl"
            >
              ครบทั้ง 4 เสาหลักในระบบเดียว — ใช้งานจริงโดยครูและนักเรียนทั่วประเทศ
            </h2>
          </div>
          <p className="text-xs font-medium text-[#57534E] sm:text-sm">
            1 การ์ด = 1 โซลูชันชัดเจน · ไม่มีค่ารายเดือนแอบแฝง
          </p>
        </div>

        {/* 3-Column Core Bento Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: 20+ GAS School Systems */}
          <article
            data-theme="systems"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-[0_8px_22px_rgba(28,25,23,0.04)] transition hover:border-[#BFDBFE] hover:shadow-md"
          >
            <div className="chameleon-ribbon" aria-hidden="true" />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold">
                  <Cpu className="h-3.5 w-3.5 shrink-0" />
                  <span>เสา 1 • ระบบโรงเรียน</span>
                </span>
                <span className="text-xs font-bold text-[#1E40AF]">0฿/เดือน</span>
              </div>

              <div className="pt-1">
                <p className="score-num font-prompt text-3xl font-black text-[#1E40AF] sm:text-4xl">
                  20+ ระบบ GAS
                </p>
                <h3 className="mt-1 font-prompt text-base font-extrabold text-[#1C1917]">
                  ระบบโรงเรียน Google Apps Script ซื้อขาด
                </h3>
              </div>

              <p className="text-sm leading-[1.7] text-[#57534E]">
                ห้องสอบกันโกง (ฟรี 0฿), เช็กชื่อ QR ส่งออก ปพ.5, แจ้งซ่อม Telegram, จองรถโรงเรียน — ข้อมูลอยู่ใน Google Drive โรงเรียน 100% ปลอดภัยตาม PDPA
              </p>
            </div>

            <div className="border-t border-[#E7E2DA]/80 bg-[#EFF6FF]/45 px-6 py-4">
              <Link
                href="/systems"
                className="inline-flex min-h-[44px] w-full items-center justify-between text-sm font-extrabold text-[#1E40AF] transition group-hover:translate-x-0.5"
              >
                <span>เปิดดูคลังระบบโรงเรียน</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </article>

          {/* Card 2: 11 Exam Arenas */}
          <article
            data-theme="arenas"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-[0_8px_22px_rgba(28,25,23,0.04)] transition hover:border-[#FED7AA] hover:shadow-md"
          >
            <div className="chameleon-ribbon" aria-hidden="true" />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold">
                  <Trophy className="h-3.5 w-3.5 shrink-0" />
                  <span>เสา 2 • สนามซ้อมสอบ</span>
                </span>
                <span className="text-xs font-bold text-[#C2410C]">อัปเดต 2570</span>
              </div>

              <div className="pt-1">
                <p className="score-num font-prompt text-3xl font-black text-[#C2410C] sm:text-4xl">
                  11 สนามสอบ
                </p>
                <h3 className="mt-1 font-prompt text-base font-extrabold text-[#1C1917]">
                  คลัง 5,540 ข้อสอบเฉลย 4 มิติ + กระดาษ OMR 2B
                </h3>
              </div>

              <p className="text-sm leading-[1.7] text-[#57534E]">
                ก.พ. 2570 e-Exam, ครูผู้ช่วย, นายสิบตำรวจ, ท้องถิ่น, TGAT, ม.1/ม.4 Gifted, คุรุสภา และรอง ผอ. ทดลองซ้อมฟรีทันทีทุกสนาม
              </p>
            </div>

            <div className="border-t border-[#E7E2DA]/80 bg-[#FFF7ED]/65 px-6 py-4">
              <Link
                href="/arenas"
                className="inline-flex min-h-[44px] w-full items-center justify-between text-sm font-extrabold text-[#C2410C] transition group-hover:translate-x-0.5"
              >
                <span>เข้าศูนย์รวม 11 สนามสอบ</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </article>

          {/* Card 3: 30+ E-Books & 6-Cats Edu-Verse */}
          <article
            data-theme="edu"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-[0_8px_22px_rgba(28,25,23,0.04)] transition hover:border-[#FDE68A] hover:shadow-md"
          >
            <div className="chameleon-ribbon" aria-hidden="true" />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold">
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>เสา 3 • คลัง E-Book &amp; สื่อเด็ก</span>
                </span>
                <span className="text-xs font-bold text-[#B45309]">ไร้จอ 100%</span>
              </div>

              <div className="pt-1">
                <p className="score-num font-prompt text-3xl font-black text-[#B45309] sm:text-4xl">
                  30+ E-Book
                </p>
                <h3 className="mt-1 font-prompt text-base font-extrabold text-[#1C1917]">
                  คู่มือ ว.PA ครูไทย &amp; ใบงานแก๊ง 6 แมว
                </h3>
              </div>

              <p className="text-sm leading-[1.7] text-[#57534E]">
                คัมภีร์ ว.PA Mastery + วิจัยในชั้นเรียน + แจกฟรี 5 คัมภีร์ 2570 และชุดใบงานนิทานฝึก EF ปฐมวัย 3–7 ปี (มีตัวอย่างฟรี 80 หน้า)
              </p>
            </div>

            <div className="border-t border-[#E7E2DA]/80 bg-[#FEF3E2]/65 px-6 py-4 flex items-center justify-between gap-3">
              <Link
                href="/ebooks"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-extrabold text-[#9A3412] hover:underline"
              >
                <span>คลัง E-Book</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                href="/edu"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-extrabold text-[#0F766E] hover:underline"
              >
                <span>สื่อแก๊ง 6 แมว</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </article>
        </div>

        {/* Bottom Highlight Row: SlipOK 1-3s Instant Delivery + Direct Founder Guarantee */}
        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E7E2DA] bg-white p-5 shadow-[0_8px_22px_rgba(28,25,23,0.04)] sm:p-6 lg:grid-cols-12 lg:items-center">
          <div className="flex items-start gap-3.5 lg:col-span-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="score-num font-prompt text-lg font-black text-[#1C1917]">
                  SlipOK อัตโนมัติ 1–3 วินาที
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-900">
                  <Zap className="h-3 w-3" />
                  24 ชม.
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
                โอน PromptPay อัปโหลดสลิปแล้วรับไฟล์/เปิดสิทธิ์ทันที ไม่ต้องรอแอดมินตอบข้ามคืน
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 lg:col-span-7">
            <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-center">
              <div className="score-num font-prompt text-base font-black text-[#1C1917] sm:text-lg">
                ≤ 5,000฿
              </div>
              <div className="text-[11px] font-semibold text-[#57534E]">
                เบิกงบ สพฐ. ง่าย
              </div>
            </div>
            <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-center">
              <div className="score-num font-prompt text-base font-black text-[#1C1917] sm:text-lg">
                4,000+
              </div>
              <div className="text-[11px] font-semibold text-[#57534E]">
                ผู้ใช้งานจริง
              </div>
            </div>
            <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-center">
              <div className="inline-flex items-center justify-center gap-1 font-prompt text-base font-black text-[#1E40AF] sm:text-lg">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>PDPA</span>
              </div>
              <div className="text-[11px] font-semibold text-[#57534E]">
                ดูแลตรง LINE OA
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
