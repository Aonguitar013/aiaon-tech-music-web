"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Drawer } from "@base-ui/react/drawer";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

export interface PreviewSlide {
  src: string;
  alt: string;
  caption: string;
  badge?: string;
}

export interface PreviewPreset {
  id: "edu-6cats" | "gas-systems";
  theme: "edu" | "systems";
  badge: string;
  title: string;
  subtitle: string;
  highlights: string[];
  slides: PreviewSlide[];
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export const INSTANT_PREVIEW_PRESETS: Record<PreviewPreset["id"], PreviewPreset> = {
  "edu-6cats": {
    id: "edu-6cats",
    theme: "edu",
    badge: "พรีวิวใบงานจริง • แก๊ง 6 แมว (3–7 ปี)",
    title: "ตัวอย่างใบงาน EF แก้ลูกติดจอ (6 หน้าจริง)",
    subtitle:
      "ไฟล์ PDF พิมพ์ A4 ไม่มีลายน้ำ พร้อมเวอร์ชันสีและขาว-ดำประหยัดหมึก แตะปัดดูทีละหน้าได้เลย",
    highlights: [
      "สื่อไร้จอ 100% สอดคล้องแนวทางราชวิทยาลัยกุมารแพทย์",
      "ได้ทั้งหน้าสีสดใส + หน้าขาว-ดำระบายสี",
      "มีฟรีตัวอย่าง 80 หน้าให้ลองพิมพ์ก่อนซื้อ",
    ],
    slides: [
      {
        src: "/edu/ef01/mockup-01-cover.webp",
        alt: "หน้าปกชุดใบงานแก๊ง 6 แมว ฝึกสมอง EF",
        caption: "หน้า 1/6 — ปกชุดกิจกรรมแก๊ง 6 แมว ปฐมวัย 3–7 ขวบ",
        badge: "ปกชุดกิจกรรม",
      },
      {
        src: "/edu/ef01/mockup-02-missions.webp",
        alt: "ตัวอย่างภารกิจฝึกทักษะ EF",
        caption: "หน้า 2/6 — ภารกิจลากเส้น จับคู่ และฝึกควบคุมสมาธิ EF",
        badge: "ภารกิจ EF",
      },
      {
        src: "/edu/ef01/mockup-03-color-bw.webp",
        alt: "เปรียบเทียบเวอร์ชันสีและขาวดำประหยัดหมึก",
        caption: "หน้า 3/6 — มีให้ครบทั้งไฟล์สีสดใส และไฟล์ขาว-ดำประหยัดหมึก",
        badge: "สี + ขาวดำ",
      },
      {
        src: "/edu/ef01/mockup-04-editions.webp",
        alt: "แยกสิทธิ์ใช้งานที่บ้าน Home และห้องเรียน Class",
        caption: "หน้า 4/6 — แยกแพ็กเกจคุณพ่อคุณแม่ (Home) และครูอนุบาล (Class)",
        badge: "Home / Class",
      },
      {
        src: "/edu/ef01/mockup-05-flatlay.webp",
        alt: "ภาพพิมพ์กระดาษ A4 ใช้งานจริงบนโต๊ะ",
        caption: "หน้า 5/6 — พิมพ์ลงกระดาษ A4 เล่นจริงบนโต๊ะ ไม่ง้อมือถือ",
        badge: "พิมพ์ A4 จริง",
      },
      {
        src: "/edu/ef01/mockup-06-ipad.webp",
        alt: "เปิดเขียนบน iPad หรือแท็บเล็ตได้ด้วย",
        caption: "หน้า 6/6 — รองรับเปิดเขียนบน iPad / GoodNotes หรือพิมพ์แจกทั้งห้อง",
        badge: "พิมพ์ / iPad",
      },
    ],
    ctaLabel: "เข้าดูชุดแก๊ง 6 แมวทั้งหมด",
    ctaHref: "/edu",
    secondaryLabel: "โหลดฟรี 80 หน้า",
    secondaryHref: "/freebies",
  },
  "gas-systems": {
    id: "gas-systems",
    theme: "systems",
    badge: "พรีวิวระบบ GAS จริง • ซื้อขาด 0฿/เดือน",
    title: "ตัวอย่างหน้าจอระบบโรงเรียน Google Apps Script",
    subtitle:
      "ทำงานบน Google Sheets + Google Drive ของโรงเรียนเอง 100% ปลอดภัยตาม PDPA เบิกงบ สพฐ. ≤ 5,000฿ ไม่ต้องลง e-GP",
    highlights: [
      "ข้อมูลอยู่ใน Google Drive โรงเรียน 100% (PDPA)",
      "ซื้อขาดครั้งเดียว ไม่มีค่ารายเดือน/ค่าเช่าโฮสติ้ง",
      "ติดตั้งพร้อมใช้ใน 2 นาที มีคู่มือ + ทีมครูอ้นดูแล",
    ],
    slides: [
      {
        src: "/images/systems/SCH-EXAMLOCK-01-hero.jpg",
        alt: "หน้าจอระบบห้องสอบออนไลน์กันสลับหน้าจอ SCH-EXAMLOCK-01 บนคอมพิวเตอร์",
        caption: "หน้าจอ 1/3 — ห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01 (แจกฟรี 0฿) ตรวจจับการสลับแท็บอัตโนมัติ",
        badge: "Desktop View",
      },
      {
        src: "/images/systems/SCH-EXAMLOCK-01-mobile.jpg",
        alt: "หน้าจอระบบห้องสอบออนไลน์กันสลับหน้าจอบนมือถือ",
        caption: "หน้าจอ 2/3 — มุมมองมือถือ (Mobile-First) นักเรียนกดสอบง่าย ปุ่มใหญ่ไม่ตกขอบ",
        badge: "Mobile View",
      },
      {
        src: "/images/mockups/system_attendance_line_1779443112798.png",
        alt: "หน้าจอระบบเช็กชื่อนักเรียน QR Code ส่งออก ปพ.5 และแจ้งเตือน LINE",
        caption: "หน้าจอ 3/3 — ระบบเช็กชื่อ QR Code บันทึกลง Google Sheets ส่งออก ปพ.5 อัตโนมัติ",
        badge: "Google Sheets + QR",
      },
    ],
    ctaLabel: "ดูคลัง 21 ระบบโรงเรียน",
    ctaHref: "/systems",
    secondaryLabel: "ออกใบเสนอราคา สพฐ.",
    secondaryHref: "/systems#b2b-school-kit",
  },
};

interface InstantPreviewDrawerProps {
  presetId: PreviewPreset["id"];
  triggerLabel?: string;
  triggerClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export function InstantPreviewDrawer({
  presetId,
  triggerLabel = "พรีวิวไว",
  triggerClassName,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: InstantPreviewDrawerProps) {
  const preset = INSTANT_PREVIEW_PRESETS[presetId];
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      setStatusMessage("");
      if (trackRef.current) {
        trackRef.current.scrollLeft = 0;
      }
    }
  }, [isOpen, presetId]);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = (index + preset.slides.length) % preset.slides.length;
      const slideWidth = track.clientWidth;
      track.scrollTo({ left: clamped * slideWidth });
      setActiveIndex(clamped);
      setStatusMessage(`หน้า ${clamped + 1} จาก ${preset.slides.length}`);
    },
    [preset.slides.length]
  );

  const handleTrackScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      const bounded = Math.max(0, Math.min(preset.slides.length - 1, idx));
      setActiveIndex((prev) => {
        if (prev !== bounded) {
          setStatusMessage(`หน้า ${bounded + 1} จาก ${preset.slides.length}`);
        }
        return bounded;
      });
    });
  }, [preset.slides.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const currentSlide = preset.slides[activeIndex] ?? preset.slides[0];

  return (
    <Drawer.Root open={isOpen} onOpenChange={setOpen} swipeDirection="down">
      {!hideTrigger && (
        <Drawer.Trigger
          className={
            triggerClassName ??
            "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-white px-3.5 py-2 text-xs font-bold text-[#1C1917] shadow-2xs transition hover:border-[#1E40AF] hover:text-[#1E40AF] cursor-pointer"
          }
        >
          <Eye className="h-4 w-4 shrink-0" />
          <span>{triggerLabel}</span>
        </Drawer.Trigger>
      )}

      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <Drawer.Popup
            data-theme={preset.theme}
            className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] shadow-2xl outline-none transition-transform duration-250 ease-out overscroll-contain sm:rounded-[28px] data-[starting-style]:translate-y-full sm:data-[starting-style]:translate-y-8 data-[ending-style]:translate-y-full sm:data-[ending-style]:translate-y-8"
          >
            {/* Chameleon Top Bar + Drag Handle */}
            <div className="chameleon-ribbon shrink-0" />
            <div className="flex flex-col items-center bg-white px-5 pt-2.5 pb-3.5 border-b border-[#E7E2DA] shrink-0">
              <div
                aria-hidden="true"
                className="mb-2.5 h-1.5 w-12 rounded-full bg-slate-300"
              />
              <div className="flex w-full items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>{preset.badge}</span>
                  </span>
                  <Drawer.Title className="font-prompt text-base font-extrabold text-[#1C1917] sm:text-lg leading-snug">
                    {preset.title}
                  </Drawer.Title>
                  <Drawer.Description className="text-xs text-[#57534E] leading-relaxed">
                    {preset.subtitle}
                  </Drawer.Description>
                </div>

                <Drawer.Close
                  aria-label="ปิดหน้าต่างพรีวิว"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E2DA] bg-[#FAF8F5] text-[#57534E] transition hover:bg-slate-200 hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </Drawer.Close>
              </div>
            </div>

            {/* Scrollable Body: Snap Carousel + Highlights */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4 overscroll-contain">
              <section
                aria-roledescription="carousel"
                aria-label={preset.title}
                className="relative"
              >
                {/* Prev / Next Controls (DOM-before-track per Modern Web Guidance) */}
                <div className="pointer-events-none absolute inset-x-2 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between">
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeIndex - 1)}
                    aria-label="ดูภาพก่อนหน้า"
                    className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E2DA] bg-white/95 text-[#1C1917] shadow-md transition hover:scale-105 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeIndex + 1)}
                    aria-label="ดูภาพถัดไป"
                    className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E2DA] bg-white/95 text-[#1C1917] shadow-md transition hover:scale-105 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Native Horizontal Scroll-Snap Track */}
                <div
                  ref={trackRef}
                  onScroll={handleTrackScroll}
                  tabIndex={0}
                  role="group"
                  aria-label="สไลด์ภาพตัวอย่าง"
                  className="aiaon-snap-track rounded-2xl border border-[#E7E2DA] bg-white shadow-xs"
                >
                  {preset.slides.map((slide, idx) => (
                    <div
                      key={slide.src}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`ภาพที่ ${idx + 1} จาก ${preset.slides.length}`}
                      className="aiaon-snap-slide relative aspect-[16/10] w-full bg-[#FAF8F5]"
                    >
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        sizes="(max-width: 640px) 92vw, 640px"
                        className="object-contain p-2"
                      />
                      {slide.badge && (
                        <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                          {slide.badge}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Live polite status for assistive tech */}
                <p className="sr-only" role="status" aria-live="polite">
                  {statusMessage}
                </p>

                {/* Caption + Accessible Dot Markers (min 24px touch area, non-color active indicator) */}
                <div className="mt-3 flex flex-col items-center gap-2">
                  <p className="text-center text-xs font-semibold text-[#1C1917]">
                    {currentSlide?.caption}
                  </p>
                  <nav
                    aria-label="เลือกหน้าตัวอย่าง"
                    className="flex items-center justify-center gap-1"
                  >
                    {preset.slides.map((slide, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={slide.src}
                          type="button"
                          onClick={() => scrollToSlide(idx)}
                          aria-label={`ไปหน้าตัวอย่างที่ ${idx + 1}`}
                          aria-current={isActive ? "true" : undefined}
                          className="inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 cursor-pointer"
                        >
                          <span
                            className={`block h-2 rounded-full transition-all ${
                              isActive
                                ? "w-6 bg-[var(--chameleon-primary)] ring-2 ring-[var(--chameleon-border)]"
                                : "w-2 bg-slate-300 hover:bg-slate-400"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </section>

              {/* Key Trust Highlights */}
              <ul className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E7E2DA] bg-white p-3.5 sm:grid-cols-3">
                {preset.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs font-medium text-[#57534E] leading-relaxed"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--chameleon-primary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Locked Sticky Footer CTA */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-[#E7E2DA] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 shrink-0">
              {preset.secondaryHref && preset.secondaryLabel ? (
                <Link
                  href={preset.secondaryHref}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#1C1917] transition hover:bg-slate-100 sm:text-sm"
                >
                  {preset.secondaryLabel}
                </Link>
              ) : (
                <span className="text-xs text-[#57534E]">ปัดลงหรือกด Esc เพื่อปิด</span>
              )}

              <Link
                href={preset.ctaHref}
                onClick={() => setOpen(false)}
                className="chameleon-btn inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold shadow-xs transition sm:flex-initial"
              >
                <span>{preset.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
