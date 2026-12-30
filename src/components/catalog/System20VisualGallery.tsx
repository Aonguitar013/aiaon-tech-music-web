"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Expand,
  Layers,
  Monitor,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import type { System20Group } from "@/data/systems-20-catalog";
import {
  CATEGORY_VISUAL_DNA,
  SYSTEM_VISUALS_MAP,
  type SystemVisualSlide,
} from "@/data/systems-20-visuals";

interface System20VisualGalleryProps {
  sku: string;
  title: string;
  group: System20Group;
  groupLabel: string;
  highlights: string[];
  fileCount: number;
}

type ViewMode = "split" | "desktop" | "mobile";

export function System20VisualGallery({
  sku,
  title,
  group,
  groupLabel,
  highlights,
  fileCount,
}: System20VisualGalleryProps) {
  const slides: SystemVisualSlide[] = SYSTEM_VISUALS_MAP[sku.toUpperCase()] ?? [];
  const dna = CATEGORY_VISUAL_DNA[group];
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    label: string;
    isMobile?: boolean;
  } | null>(null);

  if (slides.length > 0) {
    const active = slides[activeIndex] ?? slides[0];
    // Find fallback mobileSrc from any slide of this SKU if current slide doesn't have one
    const slideMobileSrc =
      active.mobileSrc ?? slides.find((s) => s.mobileSrc)?.mobileSrc;
    const slideMobileLabel =
      active.mobileLabel ??
      slides.find((s) => s.mobileSrc)?.mobileLabel ??
      "มุมมองบนมือถือ";
    const hasMobile = Boolean(slideMobileSrc);
    const effectiveMode: ViewMode = hasMobile ? viewMode : "desktop";
    const isDarkChrome = group === "automation";

    return (
      <div className="flex flex-col gap-3.5">
        {/* Top Device Mode Switcher (only when system has Mobile UI) */}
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
                  effectiveMode === "desktop" ||
                  (effectiveMode === "split" && "sm:bg-transparent")
                    ? effectiveMode === "desktop"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "bg-white text-slate-900 shadow-xs sm:bg-transparent sm:text-slate-600 sm:shadow-none"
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

        {/* STAGE: Mobile-Only Frame Mode */}
        {effectiveMode === "mobile" && slideMobileSrc ? (
          <div className="relative flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 via-white to-slate-100/80 px-4 py-7 shadow-xl shadow-slate-900/5">
            <div className="relative w-full max-w-[270px] overflow-hidden rounded-[2.25rem] border-[7px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/20">
              {/* Notch */}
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
              📱 {slideMobileLabel} — รองรับหน้าจอมือถือ 100% ใช้งานหน้างานได้ทันที
            </p>
          </div>
        ) : (
          /* STAGE: Desktop macOS Frame (with optional Overlapping Mobile Bezel on sm+) */
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/8">
              {/* Category-Adaptive Browser Top Bar */}
              <div
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 ${dna.frameHeaderCls}`}
              >
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <div
                  className={`flex min-w-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    isDarkChrome
                      ? "bg-slate-800/90 text-slate-300 ring-1 ring-slate-700"
                      : "bg-white text-slate-500 shadow-2xs ring-1 ring-slate-200/70"
                  }`}
                >
                  <Monitor className={`h-3 w-3 shrink-0 ${dna.frameUrlIconCls}`} />
                  <span className="truncate font-mono">
                    aiaon.tech/preview/{sku}
                  </span>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${dna.frameStatusBadgeCls}`}
                >
                  {dna.frameStatusLabel}
                </span>
              </div>

              {/* Desktop Real Screenshot */}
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
                <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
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

            {/* Overlapping Sleek Mobile Phone Bezel (shown in "split" mode on sm+ screens) */}
            {hasMobile && effectiveMode === "split" && slideMobileSrc && (
              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                title="คลิกเพื่อขยายดูจอมือถือเต็มๆ"
                className="group absolute -bottom-3 -right-2 z-10 hidden w-[132px] overflow-hidden rounded-[1.5rem] border-[5px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/30 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03] sm:block md:w-[148px]"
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

        {/* Clean Fullscreen Lightbox */}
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

  // Fallback card (all 20/20 systems now have real screenshots)
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-cyan-50/50 shadow-xl shadow-slate-900/5">
      <div className="flex items-center justify-between border-b border-slate-100 bg-white/80 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="font-mono text-[11px] font-semibold text-slate-500">
          {sku} • Release Package
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-cyan-700">
          <Sparkles className="h-3 w-3" />
          พร้อมใช้งาน
        </span>
      </div>
      <div className="p-6 sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-cyan-800 shadow-2xs ring-1 ring-cyan-200/70">
          <Layers className="h-3.5 w-3.5 text-cyan-600" />
          {groupLabel}
        </span>
        <ul className="mt-4 space-y-3">
          {highlights.slice(0, 3).map((hl, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 text-sm leading-relaxed text-slate-700 shadow-2xs ring-1 ring-slate-100"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span className="line-clamp-2">{hl}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-slate-200/60 pt-4 text-xs font-medium text-slate-500">
          <span>ซอร์สโค้ดเต็ม {fileCount} ไฟล์ + Demo Data</span>
          <span className="font-semibold text-cyan-700">ไม่มีค่ารายเดือนตลอดชีพ</span>
        </div>
      </div>
    </div>
  );
}
