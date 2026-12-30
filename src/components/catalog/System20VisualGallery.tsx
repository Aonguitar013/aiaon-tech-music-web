"use client";

import { useState } from "react";
import { CheckCircle2, Layers, Monitor, Sparkles } from "lucide-react";

export interface SystemVisualSlide {
  src: string;
  label: string;
  caption?: string;
}

export const SYSTEM_VISUALS_MAP: Record<string, SystemVisualSlide[]> = {
  "SCH-FLEET-01": [
    {
      src: "/images/systems/SCH-FLEET-01-hero.jpg",
      label: "1. ระบบจองรถราชการ",
      caption: "หน้าฟอร์มจองรถราชการออนไลน์ เช็กสถานะรถว่างแบบเรียลไทม์",
    },
    {
      src: "/images/systems/SCH-FLEET-01-2.jpg",
      label: "2. แจ้งซ่อม QR & แม่บ้าน",
      caption: "ศูนย์บริการอาคารสถานที่ สแกน QR แจ้งซ่อมและติดตามความคืบหน้า",
    },
    {
      src: "/images/systems/SCH-FLEET-01-3.jpg",
      label: "3. บันทึกเลขไมล์ & น้ำมัน",
      caption: "บันทึกสถิติการใช้รถ คิวงาน Telegram และออกรายงาน PDF ในคลิกเดียว",
    },
  ],
  "SCH-WPA-01": [
    {
      src: "/images/systems/SCH-WPA-01-hero.jpg",
      label: "สไลด์ประเมิน ว.PA 12 หน้า",
      caption: "เปิดนำเสนอบนเบราว์เซอร์ได้ทุกเครื่อง ฟอนต์ไม่เพี้ยน มีสคริปต์พูดและส่งออก PDF",
    },
  ],
  "SCH-TEACH-01": [
    {
      src: "/images/systems/SCH-TEACH-01-hero.jpg",
      label: "พอร์ทัลคุมการสอน 20 คาบ",
      caption: "รวมแผนการสอน ตัวชี้วัด สไลด์ และปุ่มเปิดเว็บเช็คชื่อ QR ในหน้าเดียว",
    },
  ],
  "PRO-OMNI-01": [
    {
      src: "/images/systems/PRO-OMNI-01-hero.jpg",
      label: "สถาปัตยกรรมขาย AI + SlipOK 5 ชั้น",
      caption: "เฝ้าแชต 24 ชม. ตรวจสลิปตรงธนาคาร 5 ชั้น และส่งมอบไฟล์อัตโนมัติใน 3 วินาที",
    },
  ],
  "AIOS-TGCOP-01": [
    {
      src: "/images/systems/AIOS-TGCOP-01-hero.jpg",
      label: "Telegram 2-Way Copilot & บิลเงินเดือน",
      caption: "สั่งงานด้วยเสียงพูด Voice Note + การ์ดเช็กบิลวันเงินเดือนออก รันฟรี 24 ชม.",
    },
  ],
};

interface System20VisualGalleryProps {
  sku: string;
  title: string;
  groupLabel: string;
  highlights: string[];
  fileCount: number;
}

export function System20VisualGallery({
  sku,
  title,
  groupLabel,
  highlights,
  fileCount,
}: System20VisualGalleryProps) {
  const slides = SYSTEM_VISUALS_MAP[sku.toUpperCase()] ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length > 0) {
    const active = slides[activeIndex] ?? slides[0];
    return (
      <div className="flex flex-col gap-3">
        {/* Clean macOS Browser Frame */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <div className="flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-[11px] font-medium text-slate-500 shadow-2xs ring-1 ring-slate-200/70">
              <Monitor className="h-3 w-3 text-cyan-600" />
              <span className="font-mono">aiaon.tech/preview/{sku}</span>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              ภาพงานจริง
            </span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
            <img
              src={active.src}
              alt={`${title} — ${active.label}`}
              className="h-full w-full object-cover object-top transition-opacity duration-200"
            />
          </div>

          {active.caption && (
            <div className="border-t border-slate-100 bg-white px-4 py-2.5 text-xs text-slate-500">
              {active.caption}
            </div>
          )}
        </div>

        {/* Multi-screen switcher */}
        {slides.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-cyan-400 hover:text-cyan-700"
                  }`}
                >
                  {slide.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Clean, airy Apple-style Visual Preview Card for systems without screenshots yet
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

      <div className="flex flex-col justify-between p-6 sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-cyan-800 shadow-2xs ring-1 ring-cyan-200/70">
            <Layers className="h-3.5 w-3.5 text-cyan-600" />
            {groupLabel}
          </span>
          <h2 className="mt-4 text-lg font-bold leading-snug text-slate-900">
            สิ่งที่จะได้ทันทีเมื่อดาวน์โหลด
          </h2>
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
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-slate-200/60 pt-4 text-xs font-medium text-slate-500">
          <span>ซอร์สโค้ดเต็ม {fileCount} ไฟล์ + Demo Data</span>
          <span className="font-semibold text-cyan-700">ไม่มีค่ารายเดือนตลอดชีพ</span>
        </div>
      </div>
    </div>
  );
}
