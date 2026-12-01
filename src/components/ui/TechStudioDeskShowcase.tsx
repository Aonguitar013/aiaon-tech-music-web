"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShowcaseSlide {
  id: string;
  code: string;
  tabLabel: string;
  macTitle: string;
  macSubtitle: string;
  macImage?: string;
  macStats?: { label: string; val: string; tone: string }[];
  ipadBadge: string;
  ipadTitle: string;
  ipadLine1: string;
  ipadLine2: string;
  iconSrc: string;
}

const VAULT_SLIDES: ShowcaseSlide[] = [
  {
    id: "aona09",
    code: "AONA09",
    tabLabel: "🔧 AONA09 แจ้งซ่อม QR",
    macTitle: "Smart Facility & Repair",
    macSubtitle: "แจ้งซ่อมหน้าห้อง + Telegram 2 ทาง",
    macImage: "/images/mockups/aona09_repair_telegram_mockup.jpg",
    ipadBadge: "TELEGRAM 2-WAY",
    ipadTitle: "แจ้งซ่อมแอร์ ห้อง 402",
    ipadLine1: "ช่างสมชาย กดรับงานแล้ว",
    ipadLine2: "✅ ปิดงานพร้อมรูปแนบ",
    iconSrc: "/images/v2/icons/tech-icon-repair.webp",
  },
  {
    id: "aona10",
    code: "AONA10",
    tabLabel: "🧼 AONA10 สุขาภิบาล",
    macTitle: "Hygiene QR Matrix 3 เวลา",
    macSubtitle: "เช้า • เที่ยง • เย็น Live Heatmap",
    macImage: "/images/mockups/aona10_hygiene_matrix_mockup.jpg",
    ipadBadge: "LIVE MATRIX",
    ipadTitle: "ตรวจรอบเช้า 100%",
    ipadLine1: "อาคาร 1–4 สะอาดผ่านเกณฑ์",
    ipadLine2: "📄 ส่งสรุป PDF ผู้บริหาร",
    iconSrc: "/images/v2/icons/tech-icon-attendance.webp",
  },
  {
    id: "aone09",
    code: "AONE09",
    tabLabel: "🏫 AONE09 ห้องเรียนสีขาว",
    macTitle: "ระบบห้องเรียนสีขาว 4 ฝ่าย",
    macSubtitle: "ผังแกนนำ 25 คน + เล่ม PDF 37 หน้า",
    macStats: [
      { label: "ฝ่ายการเรียน", val: "100%", tone: "bg-blue-50 text-blue-800 border-blue-200" },
      { label: "ปลอดยาเสพติด", val: "ผ่านเกณฑ์", tone: "bg-emerald-50 text-emerald-800 border-emerald-200" },
      { label: "รายงาน สพฐ.", val: "37 หน้า PDF", tone: "bg-amber-50 text-amber-900 border-amber-200" },
    ],
    ipadBadge: "1-CLICK PDF",
    ipadTitle: "เสกเล่มรายงาน 37 หน้า",
    ipadLine1: "ผังองค์กร + สถิติครบ 4 ฝ่าย",
    ipadLine2: "⚡ ประหยัดเวลาครู 20 ชม.",
    iconSrc: "/images/v2/icons/tech-icon-pdf-report.webp",
  },
];

const SERVICES_SLIDES: ShowcaseSlide[] = [
  {
    id: "custom-attendance",
    code: "BESPOKE 01",
    tabLabel: "📋 ระบบเช็คชื่อ & นักเรียน",
    macTitle: "Custom Student Attendance",
    macSubtitle: "ปรับตรงตามแบบฟอร์มโรงเรียน 100%",
    macStats: [
      { label: "มาเรียนวันนี้", val: "98.4%", tone: "bg-emerald-50 text-emerald-800 border-emerald-200" },
      { label: "แจ้งผู้ปกครอง", val: "Real-time", tone: "bg-blue-50 text-blue-800 border-blue-200" },
      { label: "สรุป ปพ.5", val: "อัตโนมัติ", tone: "bg-amber-50 text-amber-900 border-amber-200" },
    ],
    ipadBadge: "LINE / TELEGRAM",
    ipadTitle: "แจ้งเตือนผู้ปกครองทันที",
    ipadLine1: "ด.ช.ธีรภัทร สแกนเข้าโรงเรียน",
    ipadLine2: "🛡️ ข้อมูลบน Drive โรงเรียน",
    iconSrc: "/images/v2/icons/tech-icon-attendance.webp",
  },
  {
    id: "custom-admin",
    code: "BESPOKE 02",
    tabLabel: "🏢 บริหารอาคาร & พัสดุ",
    macTitle: "Smart Asset & Facility ERP",
    macSubtitle: "ยืม-คืน QR + จองรถ + แจ้งซ่อมครบวงจร",
    macImage: "/images/mockups/aona09_repair_telegram_mockup.jpg",
    ipadBadge: "QR WORKFLOW",
    ipadTitle: "อนุมัติใช้รถโรงเรียน",
    ipadLine1: "รองฯ ฝ่ายบริหาร กดอนุมัติแล้ว",
    ipadLine2: "🧾 ออกใบเสนอราคาเบิกงบได้",
    iconSrc: "/images/v2/icons/tech-icon-school.webp",
  },
  {
    id: "custom-cert",
    code: "BESPOKE 03",
    tabLabel: "🏅 เกียรติบัตร QR กันปลอม",
    macTitle: "Auto Certificate & QR Verify",
    macSubtitle: "สร้าง PDF นับพันใบจาก Google Slides",
    macStats: [
      { label: "ออกเกียรติบัตร", val: "1,250 ใบ", tone: "bg-blue-50 text-blue-800 border-blue-200" },
      { label: "สแกนตรวจ QR", val: "กันปลอม 100%", tone: "bg-emerald-50 text-emerald-800 border-emerald-200" },
      { label: "ค่ารายเดือน", val: "0 ฿ ตลอดชีพ", tone: "bg-amber-50 text-amber-900 border-amber-200" },
    ],
    ipadBadge: "QR VERIFIED",
    ipadTitle: "ตรวจสอบเกียรติบัตรแท้",
    ipadLine1: "รหัสอ้างอิง YV-2026-0891",
    ipadLine2: "✨ ส่งเข้าอีเมลผู้รับอัตโนมัติ",
    iconSrc: "/images/v2/icons/tech-icon-certificate.webp",
  },
];

export function TechStudioDeskShowcase({
  mode = "vault",
  priority = false,
  className,
}: {
  mode?: "vault" | "services";
  priority?: boolean;
  className?: string;
}) {
  const slides = mode === "services" ? SERVICES_SLIDES : VAULT_SLIDES;
  const [activeIdx, setActiveIdx] = useState(0);
  const current = slides[activeIdx] || slides[0];

  return (
    <div
      className={cn(
        "rounded-3xl bg-white border border-[#E2E8F0] p-3 sm:p-4 shadow-[0_8px_22px_rgba(15,23,42,0.05)] space-y-3",
        className
      )}
    >
      {/* Sunlit Studio Desk Mockup (TECH_V2_MOCKUP_DESK_01) with Live Screen Overlays */}
      <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] select-none">
        <Image
          src="/images/v2/tech-mockup-desk-01.webp"
          alt="AiAon Tech — ระบบโรงเรียนอัตโนมัติบน MacBook และ iPad"
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 540px"
        />

        {/* 1. MacBook Screen Live SaaS Window (measured pixel coordinates: left 17.02%, top 16.37%, w 45.22%, h 48.88%) */}
        <div
          style={{
            left: "17.02%",
            top: "16.37%",
            width: "45.22%",
            height: "48.88%",
          }}
          className="absolute overflow-hidden rounded-[2px] bg-[#F8FAFC] flex flex-col justify-between shadow-inner"
        >
          {/* Mini macOS SaaS Top Bar */}
          <div className="h-[14%] min-h-[12px] px-1.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-1 shrink-0">
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="text-[6.5px] sm:text-[8px] font-mono font-bold text-[#1D4ED8] truncate">
              {current.code} • Google Workspace Web App
            </span>
            <span className="text-[6px] sm:text-[7px] font-mono text-emerald-700 font-bold">
              0฿/ด.
            </span>
          </div>

          {/* Screen Body */}
          {current.macImage ? (
            <div className="relative flex-1 w-full bg-white overflow-hidden">
              <img
                src={current.macImage}
                alt={current.macTitle}
                className="w-full h-full object-cover object-top"
              />
            </div>
          ) : (
            <div className="flex-1 p-1.5 sm:p-2.5 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF] flex flex-col justify-between overflow-hidden">
              <div className="flex items-center gap-1.5">
                <img
                  src={current.iconSrc}
                  alt=""
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg object-contain bg-white border border-[#E2E8F0] p-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[8px] sm:text-[10px] font-extrabold text-[#0F172A] truncate leading-tight">
                    {current.macTitle}
                  </div>
                  <div className="text-[6.5px] sm:text-[8px] text-[#475569] truncate">
                    {current.macSubtitle}
                  </div>
                </div>
              </div>

              {current.macStats && (
                <div className="grid grid-cols-3 gap-1 my-auto">
                  {current.macStats.map((st) => (
                    <div
                      key={st.label}
                      className={cn(
                        "rounded-md border px-1 py-1 text-center",
                        st.tone
                      )}
                    >
                      <div className="text-[7.5px] sm:text-[9.5px] font-extrabold leading-none">
                        {st.val}
                      </div>
                      <div className="text-[5.5px] sm:text-[7px] opacity-85 truncate mt-0.5">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-md bg-white border border-[#BFDBFE] px-1.5 py-0.5 flex items-center justify-between text-[6px] sm:text-[7.5px] font-semibold text-[#1E293B]">
                <span className="truncate">✓ เชื่อม Google Sheets + Drive โรงเรียน</span>
                <span className="text-[#2563EB] font-bold shrink-0">PDPA 100%</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Standing iPad Screen Live Telegram / Mobile UI (measured pixel coordinates) */}
        <div
          style={{
            left: "69.15%",
            top: "18.80%",
            width: "20.20%",
            height: "52.20%",
            transform: "skewX(-1.8deg)",
          }}
          className="absolute overflow-hidden rounded-[6px] bg-gradient-to-b from-[#EFF6FF] via-white to-[#F8FAFC] p-1.5 sm:p-2 flex flex-col justify-between border border-[#E2E8F0]/60"
        >
          <div className="flex items-center justify-between gap-0.5">
            <span className="px-1 py-0.5 rounded bg-[#2563EB] text-white text-[5px] sm:text-[6.5px] font-mono font-bold truncate">
              {current.ipadBadge}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          </div>

          <div className="my-auto flex flex-col items-center text-center gap-1">
            <img
              src="/images/v2/icons/tech-icon-telegram.webp"
              alt=""
              className="w-5 h-5 sm:w-7 sm:h-7 object-contain drop-shadow-2xs"
            />
            <div className="text-[6.5px] sm:text-[8.5px] font-extrabold text-[#0F172A] leading-tight line-clamp-2">
              {current.ipadTitle}
            </div>
            <div className="text-[5.5px] sm:text-[7px] text-[#475569] leading-tight line-clamp-2">
              {current.ipadLine1}
            </div>
          </div>

          <div className="rounded bg-emerald-50 border border-emerald-200 px-1 py-0.5 text-center text-[5.5px] sm:text-[7px] font-bold text-emerald-800 truncate">
            {current.ipadLine2}
          </div>
        </div>
      </div>

      {/* Interactive Switcher Pills (100% Real Interactive Controls) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {slides.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                  active
                    ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-2xs"
                    : "bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#1E293B] border-[#E2E8F0]"
                )}
              >
                {s.tabLabel}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>0 ฿/เดือน</span>
        </span>
      </div>

      {/* Receipt / School Budget Trust Strip */}
      <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#1E3A8A]">
        <span className="font-semibold flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          <span className="truncate">
            🧾 ออกใบเสร็จรับเงิน / ใบเสนอราคาเบิกงบโรงเรียน &amp; SME ได้
          </span>
        </span>
        <span className="font-mono font-bold text-[#1D4ED8] shrink-0 hidden sm:inline">
          PDPA SAFE
        </span>
      </div>
    </div>
  );
}
