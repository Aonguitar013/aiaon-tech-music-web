"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Expand,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { AONE_SYSTEM_META } from "@/components/marketplace/DvdCaseMockup";

export interface GasVisualSlide {
  src: string;
  label: string;
  caption?: string;
  mobileSrc?: string;
  mobileLabel?: string;
}

/**
 * Real UI / Verified Mockup Visuals for legacy GAS systems (/dashboard/marketplace/[id])
 * Mapped to existing verified assets in /public/images/
 */
export const GAS_SYSTEM_VISUALS: Record<string, GasVisualSlide[]> = {
  AONA09: [
    {
      src: "/images/mockups/aona09_repair_telegram_mockup.jpg",
      label: "1. หน้าจอแจ้งซ่อม QR & Telegram 2 ทาง",
      caption:
        "สแกน QR หน้าห้องถ่ายรูปแจ้งซ่อมใน 10 วิ เด้งเข้ากลุ่ม Telegram ช่างกดรับ-ปิดงานได้ทันที",
      mobileSrc: "/images/systems/SCH-FLEET-01-mobile.jpg",
      mobileLabel: "หน้าจอมือถือช่าง & แม่บ้าน",
    },
    {
      src: "/images/systems/SCH-FLEET-01-2.jpg",
      label: "2. ศูนย์บริการอาคารสถานที่ (Live UI)",
      caption:
        "ติดตามความคืบหน้าแยกตามอาคาร พร้อมประเมินความพึงพอใจ CSAT และรายงาน PDF 1 คลิก",
      mobileSrc: "/images/systems/SCH-FLEET-01-mobile.jpg",
      mobileLabel: "หน้าจอมือถือแจ้งซ่อม QR",
    },
  ],
  AONA10: [
    {
      src: "/images/mockups/aona10_hygiene_matrix_mockup.jpg",
      label: "Live Matrix Heatmap ตรวจสุขาภิบาล 3 เวลา",
      caption:
        "แม่บ้านสแกน QR ถ่ายรูป Before-After ขึ้นกระดานเขียว/แดงอัตโนมัติ พร้อมแจ้งเตือน Telegram 3 รอบเวลา",
    },
  ],
  AONA02: [
    {
      src: "/images/systems/SCH-FLEET-01-hero.jpg",
      label: "1. ฟอร์มจองรถราชการออนไลน์",
      caption:
        "เช็กสถานะรถว่างแบบเรียลไทม์ผ่าน Google Calendar พร้อมระบบอนุมัติและคิวรถโรงเรียน",
    },
    {
      src: "/images/systems/SCH-FLEET-01-3.jpg",
      label: "2. บันทึกเลขไมล์ & ค่าน้ำมัน",
      caption:
        "บันทึกไมล์ เติมน้ำมันแนบรูปบิล และออกรายงาน PDF สรุปเสนอผู้บริหารในคลิกเดียว",
    },
  ],
  AONA05: [
    {
      src: "/images/systems/SCH-GEAR-01-hero.jpg",
      label: "ระบบยืม-คืนพัสดุ & อุปกรณ์ส่วนกลาง QR",
      caption:
        "เช็กสถานะว่าง/ยืมอยู่/ส่งซ่อมแบบเรียลไทม์ สแกน QR Tag ยืม-คืนและแจ้งเตือนของค้างส่งอัตโนมัติ",
      mobileSrc: "/images/systems/SCH-GEAR-01-mobile.jpg",
      mobileLabel: "ยืม-คืนผ่านมือถือหน้าห้องปฏิบัติการ",
    },
  ],
  AONE01: [
    {
      src: "/images/mockups/system_attendance_line_1779443112798.png",
      label: "ระบบเช็คชื่อ & แจ้งเตือนผู้ปกครอง LINE/Telegram",
      caption:
        "ติ๊กเช็คชื่อและตรวจเครื่องแบบในมือถือ 1 คลิก ส่งสรุปเข้ากลุ่มผู้ปกครองและคำนวณเวลาเรียน ปพ.5 อัตโนมัติ",
    },
  ],
  AONE11: [
    {
      src: "/images/systems/SCH-MQUEST-01-2.jpg",
      label: "กระดานจองคิวสอบปฏิบัติ & บัตรนัดสอบดิจิทัล",
      caption:
        "ลดปัญหาเด็กยืนออหน้าห้องสอบ มีบอร์ดเรียกคิวสด Real-time พร้อมบันทึกคะแนนรูบริกส์ลง Sheets ทันที",
    },
  ],
};

interface GasSystemVisualStageProps {
  code: string;
  title: string;
  categoryName: string;
  tagline?: string;
  pills?: string[];
  mockupImageUrl?: string | null;
  highlights?: string[];
  isFree?: boolean;
}

type ViewMode = "split" | "desktop" | "mobile";

export function GasSystemVisualStage({
  code,
  title,
  categoryName,
  tagline,
  pills = [],
  mockupImageUrl,
  highlights = [],
  isFree = false,
}: GasSystemVisualStageProps) {
  const cleanCode = (code || "AIAON").toUpperCase().trim();
  const matchedKey =
    Object.keys(GAS_SYSTEM_VISUALS).find((k) => cleanCode.includes(k)) ?? "";
  const presetSlides: GasVisualSlide[] = matchedKey
    ? GAS_SYSTEM_VISUALS[matchedKey]
    : [];

  // Use only curated verified real UI visuals; avoid mismatched legacy stock images from DB
  const slides: GasVisualSlide[] = presetSlides;

  const meta =
    AONE_SYSTEM_META[
      Object.keys(AONE_SYSTEM_META).find((k) => cleanCode.includes(k)) ||
        "AIAON"
    ] || AONE_SYSTEM_META["AIAON"];

  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    label: string;
    isMobile?: boolean;
  } | null>(null);

  if (slides.length > 0) {
    const active = slides[activeIndex] ?? slides[0];
    const slideMobileSrc =
      active.mobileSrc ?? slides.find((s) => s.mobileSrc)?.mobileSrc;
    const slideMobileLabel =
      active.mobileLabel ??
      slides.find((s) => s.mobileSrc)?.mobileLabel ??
      "มุมมองบนมือถือ";
    const hasMobile = Boolean(slideMobileSrc);
    const effectiveMode: ViewMode = hasMobile ? viewMode : "desktop";

    return (
      <div className="flex flex-col gap-3.5 font-prompt">
        {/* Device Mode Switcher */}
        {hasMobile && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              สลับมุมมองหน้าจอจริง:
            </span>
            <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:inline-flex ${
                  effectiveMode === "split"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>คอม + มือถือ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("desktop")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  effectiveMode === "desktop"
                    ? "bg-white text-slate-900 shadow-xs"
                    : effectiveMode === "split"
                      ? "bg-white text-slate-900 shadow-xs sm:bg-transparent sm:text-slate-600 sm:shadow-none"
                      : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>จอคอม</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  effectiveMode === "mobile"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>จอมือถือ</span>
              </button>
            </div>
          </div>
        )}

        {/* Mobile-Only Frame */}
        {effectiveMode === "mobile" && slideMobileSrc ? (
          <div className="relative flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 via-white to-slate-100/80 px-4 py-7 shadow-xl shadow-slate-900/5">
            <div className="relative w-full max-w-[260px] overflow-hidden rounded-[2.25rem] border-[7px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/20">
              <div className="mx-auto flex h-5 w-24 items-center justify-center rounded-b-xl bg-slate-900">
                <span className="h-1 w-10 rounded-full bg-slate-700" />
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxSrc({
                    src: slideMobileSrc,
                    label: slideMobileLabel,
                    isMobile: true,
                  })
                }
                className="group relative block aspect-[390/760] w-full overflow-hidden bg-white text-left"
                title="คลิกเพื่อขยายเต็มจอ"
              >
                <img
                  src={slideMobileSrc}
                  alt={`${title} — ${slideMobileLabel}`}
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-white opacity-90 backdrop-blur-xs">
                  <Expand className="h-3 w-3" />
                  ขยายดูเต็มจอ
                </span>
              </button>
            </div>
            <p className="mt-4 text-center text-xs font-medium text-slate-600">
              {slideMobileLabel} — รองรับหน้าจอมือถือ 100% ใช้งานหน้างานได้ทันที
            </p>
          </div>
        ) : (
          /* Desktop macOS Frame */
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/8">
              <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/50 px-3.5 py-2.5 sm:px-4">
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 shadow-2xs ring-1 ring-slate-200/70">
                  <Monitor className="h-3 w-3 shrink-0 text-blue-600" />
                  <span className="truncate font-mono">
                    aiaon.tech/gas/{cleanCode}
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {isFree ? "แจกฟรี 0 ฿" : "ใช้จริงในโรงเรียน"}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLightboxSrc({
                    src: active.src,
                    label: active.label,
                    isMobile: false,
                  })
                }
                className="group relative block aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left"
                title="คลิกเพื่อขยายภาพใหญ่"
              >
                <img
                  src={active.src}
                  alt={`${title} — ${active.label}`}
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.01]"
                />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                  <Expand className="h-3 w-3" />
                  คลิกดูภาพใหญ่
                </span>
              </button>

              {active.caption && (
                <div className="border-t border-slate-100 bg-white px-4 py-2.5 text-xs leading-relaxed text-slate-600">
                  {active.caption}
                </div>
              )}
            </div>

            {/* Overlapping Mobile Bezel on sm+ */}
            {hasMobile && effectiveMode === "split" && slideMobileSrc && (
              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                title="คลิกเพื่อขยายดูจอมือถือเต็มๆ"
                className="group absolute -bottom-3 -right-2 z-10 hidden w-[124px] overflow-hidden rounded-[1.5rem] border-[5px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/30 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03] sm:block md:w-[138px]"
              >
                <div className="mx-auto flex h-3 w-14 items-center justify-center rounded-b-lg bg-slate-900">
                  <span className="h-0.5 w-6 rounded-full bg-slate-700" />
                </div>
                <div className="relative aspect-[390/700] w-full overflow-hidden bg-white">
                  <img
                    src={slideMobileSrc}
                    alt={`${title} — ${slideMobileLabel}`}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent px-2 pb-1.5 pt-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white">
                      <Smartphone className="h-2.5 w-2.5 text-cyan-300" />
                      ดูจอมือถือ
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        )}

        {/* Multi-screen Switcher */}
        {slides.length > 1 && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    if (viewMode === "mobile" && !slide.mobileSrc) {
                      setViewMode("desktop");
                    }
                  }}
                  className={`min-h-[36px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900"
                  }`}
                >
                  {slide.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Fullscreen Lightbox */}
        {lightboxSrc && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
            onClick={() => setLightboxSrc(null)}
          >
            <div
              className={`relative flex max-h-[92vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${
                lightboxSrc.isMobile ? "w-full max-w-[420px]" : "w-full max-w-5xl"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-xs font-bold text-slate-800 sm:text-sm">
                  {title} — {lightboxSrc.label}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxSrc(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  aria-label="ปิดหน้าต่างขยายภาพ"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-auto bg-slate-100 p-2">
                <img
                  src={lightboxSrc.src}
                  alt={lightboxSrc.label}
                  className="mx-auto max-h-[80vh] w-auto rounded-lg object-contain"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Apple-Style Clean SaaS Browser Window Preview (Zero Dark DVD Box!)
  const featureItems =
    highlights.length > 0
      ? highlights.slice(0, 3)
      : pills.length > 0
        ? pills.slice(0, 3)
        : [
            "รันบน Google Workspace ของคุณเอง 100% ไร้ค่ารายเดือน",
            "รองรับหน้าจอมือถือและคอมพิวเตอร์ พร้อมคู่มือติดตั้ง 2 นาที",
            "ซอร์สโค้ดเปิด 100% แก้ไขชื่อโรงเรียนและโลโก้ได้อิสระ",
          ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/6 font-prompt">
      {/* macOS Clean Browser Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/50 px-4 py-2.5">
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
        </div>
        <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 shadow-2xs ring-1 ring-slate-200/70">
          <Monitor className="h-3 w-3 shrink-0 text-blue-600" />
          <span className="truncate font-mono">aiaon.tech/gas/{cleanCode}</span>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
          {isFree ? "แจกฟรี 0 ฿" : "ใช้จริงในโรงเรียน"}
        </span>
      </div>

      {/* Warm Editorial Workspace Canvas */}
      <div className="bg-gradient-to-br from-[#FAF8F5] via-white to-blue-50/40 p-5 sm:p-7">
        {/* App Header Row inside Browser */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-2xl">
              {meta.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70">
                  {cleanCode}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {categoryName}
                </span>
              </div>
              <p className="mt-1 text-sm font-extrabold text-slate-900 sm:text-base">
                {meta.shortName}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            {meta.badge}
          </span>
        </div>

        {/* Clean Feature Blueprint Cards */}
        <div className="mt-4 space-y-2.5">
          {featureItems.map((hl, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/95 px-3.5 py-3 text-xs leading-relaxed text-slate-700 shadow-2xs sm:text-sm"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{hl}</span>
            </div>
          ))}
        </div>

        {/* Tech & Deployment Footer Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Google Sheets + Apps Script
          </span>
          <span className="font-semibold text-blue-700">
            {meta.docSpec} • ตลอดชีพ
          </span>
        </div>
      </div>
    </div>
  );
}
