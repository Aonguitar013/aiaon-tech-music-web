"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, QrCode, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlatlayKitSlide {
  id: string;
  sku: string;
  slug: string;
  tabLabel: string;
  sheetTitle: string;
  sheetSubtitle: string;
  coverImg: string;
  charImg: string;
  freebiePdf: string;
  appBadge: string;
  appTitle: string;
  appTimer: string;
  appDesc: string;
  accentPill: string;
  accentBtn: string;
}

const FLATLAY_SLIDES: FlatlayKitSlide[] = [
  {
    id: "ef01",
    sku: "EDU-EF01",
    slug: "ef01",
    tabLabel: "🧠 EF01 น้องแซลมอน",
    sheetTitle: "ภารกิจนักสืบสมองไว EF",
    sheetSubtitle: "ซูโดกุภาพ 4×4 & โค้ดดิ้งไร้จอ",
    coverImg: "/edu/ef01/mockup-01-cover.webp",
    charImg: "/edu/salmon-3d.webp",
    freebiePdf: "/edu/ef01/EDU-EF01_Freebie_5Pages_TH.pdf",
    appBadge: "FOCUS TIMER",
    appTitle: "จับเวลาสมาธิ",
    appTimer: "15:00",
    appDesc: "เสียงกระดิ่งชมเชยไร้โฆษณา",
    accentPill: "bg-amber-100 text-amber-950 border-amber-300",
    accentBtn: "bg-[#FBBF24] hover:bg-amber-400 text-[#020617]",
  },
  {
    id: "rt01",
    sku: "EDU-RT01",
    slug: "rt01",
    tabLabel: "⏰ RT01 แม่ใหญ่สร้างวินัย",
    sheetTitle: "ตารางกิจวัตร 30 วัน",
    sheetSubtitle: "บอร์ดตีนตุ๊กแก + ขวดโหล 20 ดาว",
    coverImg: "/edu/rt01/mockup-01-cover.webp",
    charImg: "/edu/mami-3d.webp",
    freebiePdf: "/edu/rt01/EDU-RT01_Freebie_5Pages_TH.pdf",
    appBadge: "ROUTINE APP",
    appTitle: "ภารกิจเช้าสดใส",
    appTimer: "10:00",
    appDesc: "ทำทันเวลา รับดาวสะสม!",
    accentPill: "bg-rose-100 text-rose-900 border-rose-300",
    accentBtn: "bg-[#E11D48] hover:bg-rose-700 text-white",
  },
  {
    id: "bb01",
    sku: "EDU-BB01",
    slug: "bb01",
    tabLabel: "🪥 BB01 น้องชาบู Busy Book",
    sheetTitle: "บอร์ดแปรงฟันวิ้งๆ P15",
    sheetSubtitle: "เคลือบใสเช็ดซ้ำ + การ์ด 45 ชิ้น",
    coverImg: "/edu/bb01/mockup-01-cover.webp",
    charImg: "/edu/shabu-3d.webp",
    freebiePdf: "/edu/bb01/EDU-BB01_Freebie_5Pages_TH.pdf",
    appBadge: "BRUSH TIMER",
    appTitle: "แปรงฟันครบ 4 มุม",
    appTimer: "02:00",
    appDesc: "เพลงจังหวะสนุก ไม่ต้องบังคับ",
    accentPill: "bg-pink-100 text-pink-900 border-pink-300",
    accentBtn: "bg-[#DB2777] hover:bg-pink-700 text-white",
  },
  {
    id: "tr01",
    sku: "EDU-TR01",
    slug: "tr01",
    tabLabel: "✏️ TR01 คัดลายมือ ก–ฮ",
    sheetTitle: "คัดลายมือเส้นประ 40 หน้า",
    sheetSubtitle: "ก–ฮ, A–Z & 0–20 ขอบเจาะรู 20mm",
    coverImg: "/edu/tr01/mockup-01-cover.webp",
    charImg: "/edu/bob-3d.webp",
    freebiePdf: "/edu/tr01/EDU-TR01_Freebie_5Pages_TH.pdf",
    appBadge: "TRACE BOARD",
    appTitle: "ลากเส้นด้วยนิ้วมือ",
    appTimer: "ก – ฮ",
    appDesc: "มีเสียงอ่านไทย-อังกฤษทุกตัว",
    accentPill: "bg-teal-100 text-teal-900 border-teal-300",
    accentBtn: "bg-[#0F766E] hover:bg-teal-800 text-white",
  },
];

export function EduWorksheetFlatlayShowcase({
  variant = "edu",
  className,
}: {
  variant?: "edu" | "freebies";
  className?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = FLATLAY_SLIDES[activeIdx] || FLATLAY_SLIDES[0];

  return (
    <div
      className={cn(
        "rounded-3xl border border-amber-200/90 bg-white p-4 sm:p-6 shadow-[0_8px_22px_rgba(15,23,42,0.04)] space-y-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9EF] border border-[#FDE68A] px-3 py-1 text-xs font-extrabold text-[#92400E]">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
            <span>
              {variant === "freebies"
                ? "HYBRID PRINTABLE PREVIEW • แจกชุดทดลองฟรีครบ 16 เล่ม (รวม 80 หน้า!)"
                : "HYBRID PAPER × QR EXPERIENCE • ส่องของจริงบนโต๊ะเรียนลูก"}
            </span>
          </span>
          <h3 className="text-lg sm:text-2xl font-extrabold text-[#1E293B] leading-snug">
            {variant === "freebies"
              ? "ลองปริ้นท์ใบงาน A4 จริง + สแกนเปิดเว็บแอป QR ฟรี 0 บาท!"
              : "กระดาษ A4 ถนอมสายตา (ซ้าย) × แอปจับเวลา & เสียงอ่านไร้โฆษณาบน iPad (ขวา)"}
          </h3>
        </div>

        {/* Interactive SKU Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FLATLAY_SLIDES.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                  active
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                    : "bg-[#FFFDF7] hover:bg-[#FEF9EF] text-[#1E293B] border-amber-200"
                )}
              >
                {s.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Studio Flatlay Frame (EDU_V2_MOCKUP_FLATLAY_01) + Exact Pixel Overlays */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8">
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-amber-200/80 bg-[#FEF9EF] select-none shadow-xs">
            <Image
              src="/images/v2/edu-mockup-flatlay-01.webp"
              alt="ตัวอย่างใบงาน A4 ปริ้นท์จริงคู่กับแอป Hybrid QR บน iPad"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 760px"
            />

            {/* 1. Left A4 Paper Sheet Overlay (measured: left 19.11%, top 10.48%, width 32.02%, height 79.79%) */}
            <div
              style={{
                left: "19.11%",
                top: "10.48%",
                width: "32.02%",
                height: "79.79%",
              }}
              className="absolute overflow-hidden bg-[#FFFDF7] p-1.5 sm:p-2.5 flex flex-col justify-between"
            >
              {/* 20mm Binder Punch-Hole Margin Guide on Left Edge */}
              <div
                aria-hidden="true"
                className="absolute left-1 top-0 bottom-0 flex flex-col justify-evenly pointer-events-none opacity-45"
              >
                <span className="w-1.5 h-1.5 rounded-full border border-slate-400 bg-amber-50" />
                <span className="w-1.5 h-1.5 rounded-full border border-slate-400 bg-amber-50" />
                <span className="w-1.5 h-1.5 rounded-full border border-slate-400 bg-amber-50" />
              </div>

              <div className="pl-2 flex items-center justify-between gap-1 border-b border-amber-200/80 pb-1">
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded text-[6px] sm:text-[8px] font-mono font-extrabold border",
                    current.accentPill
                  )}
                >
                  {current.sku}
                </span>
                <span className="text-[5.5px] sm:text-[7.5px] font-bold text-slate-500 truncate">
                  A4 • 20mm Margin
                </span>
              </div>

              <div className="pl-2 my-1 flex-1 relative rounded-lg overflow-hidden border border-amber-200/70 bg-white">
                <img
                  src={current.coverImg}
                  alt={current.sheetTitle}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="pl-2 pt-0.5 flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div className="text-[6.5px] sm:text-[9px] font-extrabold text-[#1E293B] truncate">
                    {current.sheetTitle}
                  </div>
                  <div className="text-[5.5px] sm:text-[7.5px] text-slate-600 truncate">
                    {current.sheetSubtitle}
                  </div>
                </div>
                <QrCode className="w-3 h-3 sm:w-4 sm:h-4 text-[#0F172A] shrink-0" />
              </div>
            </div>

            {/* 2. Right iPad Screen Overlay (measured: left 62.02%, top 13.33%, width 27.44%, height 70.48%) */}
            <div
              style={{
                left: "62.02%",
                top: "13.33%",
                width: "27.44%",
                height: "70.48%",
              }}
              className="absolute overflow-hidden rounded-[8px] bg-gradient-to-b from-[#FEF9EF] via-white to-[#FFF5F5] p-1.5 sm:p-3 flex flex-col justify-between text-center border border-amber-100"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[5.5px] sm:text-[7.5px] font-extrabold">
                  QR APP • 0 ADs
                </span>
                <span className="text-[5.5px] sm:text-[7px] font-mono font-bold text-slate-500">
                  {current.appBadge}
                </span>
              </div>

              <div className="my-auto flex flex-col items-center gap-1">
                <img
                  src={current.charImg}
                  alt=""
                  className="w-7 h-7 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-amber-300 bg-white shadow-2xs"
                  loading="lazy"
                />
                <div className="text-[7px] sm:text-[10px] font-extrabold text-[#1E293B] leading-tight">
                  {current.appTitle}
                </div>
                <div className="font-mono text-xs sm:text-xl font-black text-rose-600 tracking-tight leading-none">
                  {current.appTimer}
                </div>
                <div className="text-[5.5px] sm:text-[7.5px] text-slate-600 leading-tight line-clamp-2">
                  {current.appDesc}
                </div>
              </div>

              <div className="rounded-lg bg-[#0F172A] text-white py-0.5 sm:py-1 px-1.5 text-[6px] sm:text-[8px] font-bold truncate">
                ▶ กดเริ่มกิจกรรมคู่กระดาษ
              </div>
            </div>
          </div>
        </div>

        {/* Right Action Card: Try Free 5-Page PDF + Open Live QR Web App */}
        <div className="lg:col-span-4 rounded-2xl bg-[#FFFDF7] border border-amber-200/90 p-4 sm:p-5 space-y-3.5">
          <div className="space-y-1">
            <span
              className={cn(
                "inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold border",
                current.accentPill
              )}
            >
              {current.sku} • ทดลองใช้ฟรี 0 ฿
            </span>
            <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              {current.sheetTitle}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ทุกเล่มได้ครบ <strong>ไฟล์สี + ขาวดำประหยัดหมึก (TH/EN)</strong> เผื่อขอบเจาะรู 20mm เข้าแฟ้ม/เคลือบตีนตุ๊กแกได้ไม่กินเนื้อหา พร้อมสแกน QR เปิดเว็บแอปคู่กระดาษฟรีตลอดชีพ
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <a
              href={current.freebiePdf}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "w-full min-h-[44px] px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xs transition",
                current.accentBtn
              )}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>โหลดใบงานทดลองฟรี 5 หน้า (PDF)</span>
            </a>

            <Link
              href={`/edu/${current.slug}`}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-[#0F172A] border border-amber-300 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <span>เปิดลองเล่นแอป QR &amp; ดูเล่มเต็ม</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
