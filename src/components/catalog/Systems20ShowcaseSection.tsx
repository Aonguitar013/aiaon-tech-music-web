"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  Layers,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  type System20Product,
  buildLineOrderUrl,
} from "@/data/systems-20-catalog";

interface Systems20ShowcaseSectionProps {
  pagePath: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const WAVE_BADGE: Record<number, { label: string; cls: string }> = {
  1: {
    label: "Wave 1 • Fast-Deploy",
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  },
  2: {
    label: "Wave 2 • School & Dashboard",
    cls: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
  },
  3: {
    label: "Wave 3 • AI OS & Bots",
    cls: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
  },
  4: {
    label: "Wave 4 • Flagship Pro",
    cls: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  },
};

const GOLD_STANDARD_ITEMS = [
  "src/ ซอร์สโค้ดเต็ม Clean UTF-8 ไม่มีข้อมูลส่วนตัวหรือ Token ลับหลุด",
  ".env.example / config.example.json พร้อมคำอธิบายภาษาไทยทุกบรรทัด",
  "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md สไตล์บ้านๆ ทำตามได้จริงทีละขั้น",
  "02_ตัวอย่างข้อมูล_DEMO_DATA/ ชุดข้อมูลจำลองพร้อมทดสอบรันเห็นผลทันที",
  "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt ใช้ได้ตลอดชีพ ไม่มีค่ารายเดือน",
  "ไฟล์ .zip แพ็กพร้อมดาวน์โหลดผ่านคลังส่งมอบ Google Drive อัตโนมัติ",
];

function formatTHB(amount: number): string {
  return amount.toLocaleString("th-TH") + " ฿";
}

function ProductCard({ item }: { item: System20Product }) {
  const [expanded, setExpanded] = useState(false);
  const wave = WAVE_BADGE[item.wave] ?? WAVE_BADGE[1];
  const diyUrl = buildLineOrderUrl(item, "DIY");
  const vipUrl = buildLineOrderUrl(item, "VIP");

  return (
    <article className="glass-card group relative flex flex-col justify-between rounded-2xl border border-cyan-500/20 bg-slate-900/55 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/45 hover:shadow-[0_0_35px_rgba(6,182,212,0.18)]">
      {/* Top badges */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1 font-mono text-xs font-semibold tracking-wide text-cyan-300">
            <Code2 className="h-3.5 w-3.5" />
            {item.sku}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${wave.cls}`}
          >
            {wave.label}
          </span>
        </div>

        {/* Title & tagline */}
        <h3 className="font-prompt text-lg font-bold leading-snug text-white transition-colors group-hover:text-cyan-300">
          {item.title}
        </h3>
        <p className="mt-2 font-prompt text-sm font-medium text-cyan-200/90">
          {item.tagline}
        </p>
        <p className="mt-2.5 font-prompt text-xs leading-relaxed text-slate-300/90">
          {item.shortDescription}
        </p>

        {/* Tech stack pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.techStack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Key highlights */}
        <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5">
          {item.highlights.slice(0, expanded ? item.highlights.length : 3).map((hl, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 font-prompt text-xs leading-relaxed text-slate-200"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>{hl}</span>
            </li>
          ))}
        </ul>

        {/* Expandable Gold Standard 6-file package breakdown */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3 inline-flex items-center gap-1.5 font-prompt text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
        >
          <Package className="h-3.5 w-3.5" />
          <span>
            {expanded
              ? "ซ่อนรายละเอียดไฟล์ในแพ็กเกจ Gold Standard"
              : "ดูสิ่งที่จะได้รับครบ 6 ชิ้นในแพ็กเกจ (Gold Standard)"}
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {expanded && (
          <div className="mt-3 rounded-xl border border-cyan-500/20 bg-slate-950/60 p-3.5">
            <p className="mb-2 flex items-center gap-1.5 font-prompt text-xs font-semibold text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              มาตรฐานส่งมอบ Gold Standard ({item.zipFile} • {item.zipSizeKb} KB)
            </p>
            <ul className="space-y-1 text-[11px] leading-relaxed text-slate-300">
              {GOLD_STANDARD_ITEMS.map((g) => (
                <li key={g} className="flex items-start gap-1.5">
                  <span className="text-emerald-400">✓</span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 2-Tier Pricing & LINE OA Order CTAs */}
      <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
        <div className="grid grid-cols-2 gap-2.5">
          {/* DIY Tier */}
          <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/25 p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-cyan-300">
              <Layers className="h-3 w-3" />
              <span>DIY โค้ด+คู่มือ 2 นาที</span>
            </div>
            <div className="mt-1 font-prompt text-lg font-extrabold text-white">
              {formatTHB(item.diyPriceTHB)}
            </div>
            <p className="text-[10px] text-slate-400">จ่ายครั้งเดียว ใช้ตลอดชีพ</p>
          </div>

          {/* VIP Setup Tier */}
          <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-amber-300">
              <Wrench className="h-3 w-3" />
              <span>VIP Setup ติดตั้งให้</span>
            </div>
            <div className="mt-1 font-prompt text-lg font-extrabold text-amber-200">
              {formatTHB(item.vipPriceTHB)}
            </div>
            <p className="text-[10px] text-slate-400">ครูอ้นเซ็ตระบบพร้อมใช้ 100%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={diyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2.5 font-prompt text-xs font-bold text-white shadow-[0_0_20px_rgba(6,182,212,0.28)] transition-all hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>สั่งซื้อ DIY ({formatTHB(item.diyPriceTHB)})</span>
          </a>
          <a
            href={vipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2.5 font-prompt text-xs font-bold text-amber-200 transition-all hover:bg-amber-500/25"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>สั่ง VIP Setup ({formatTHB(item.vipPriceTHB)})</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export function Systems20ShowcaseSection({
  pagePath,
  sectionTitle,
  sectionSubtitle,
}: Systems20ShowcaseSectionProps) {
  const [selectedWave, setSelectedWave] = useState<number | "ALL">("ALL");

  const pageItems = useMemo(() => {
    return SYSTEMS_20_CATALOG.filter((item) => item.targetPages.includes(pagePath));
  }, [pagePath]);

  const availableWaves = useMemo(() => {
    const s = new Set<number>(pageItems.map((i) => i.wave));
    return Array.from(s).sort((a, b) => a - b);
  }, [pageItems]);

  const visibleItems = useMemo(() => {
    if (selectedWave === "ALL") return pageItems;
    return pageItems.filter((i) => i.wave === selectedWave);
  }, [pageItems, selectedWave]);

  if (pageItems.length === 0) return null;

  return (
    <section
      id="aiaon-20-systems-vault"
      className="relative z-10 mx-auto my-12 w-full max-w-7xl px-4 font-prompt sm:px-6 lg:px-8"
    >
      <div className="glass-card relative overflow-hidden rounded-3xl border border-cyan-500/25 bg-slate-950/55 p-6 shadow-[0_0_50px_rgba(6,182,212,0.12)] backdrop-blur-xl sm:p-8 lg:p-10">
        {/* Ambient corner glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-blue-600/15 blur-3xl" />

        {/* Header */}
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <Cpu className="h-3.5 w-3.5" />
              <span>AiAon Tech Release Catalog • มาตรฐาน Gold Standard</span>
            </div>
            <h2 className="font-prompt text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {sectionTitle || "คลังระบบพร้อมใช้ & ซอร์สโค้ดอัตโนมัติ (DIY / VIP Setup)"}
            </h2>
            <p className="mt-2 font-prompt text-sm leading-relaxed text-slate-300">
              {sectionSubtitle ||
                "เลือกได้ 2 รูปแบบ: ซื้อซอร์สโค้ดพร้อมคู่มือติดตั้ง 2 นาที + ข้อมูล Demo (DIY) หรือให้ครูอ้นติดตั้งและตั้งค่าให้พร้อมใช้งานจริง 100% (VIP Setup) สั่งซื้อผ่าน LINE OA @deu6776s ตรวจสลิปและส่งลิงก์ดาวน์โหลดอัตโนมัติตลอด 24 ชม."}
            </p>
          </div>

          {/* Wave filter pills (shown when multiple waves exist on this page) */}
          {availableWaves.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedWave("ALL")}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedWave === "ALL"
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : "border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40"
                }`}
              >
                ทั้งหมด ({pageItems.length})
              </button>
              {availableWaves.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWave(w)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    selectedWave === w
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : "border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40"
                  }`}
                >
                  Wave {w}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div
          className={`relative mt-8 grid gap-6 ${
            visibleItems.length === 1
              ? "grid-cols-1 max-w-2xl"
              : visibleItems.length === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {visibleItems.map((item) => (
            <ProductCard key={item.sku} item={item} />
          ))}
        </div>

        {/* Trust footer strip */}
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>
              ผ่านการตรวจคลีนโค้ด Zero-Leak 100% ทุกชุด • ใช้ได้บนคอม/Google Workspace ของคุณเองตลอดชีพ
            </span>
          </div>
          <span className="font-mono text-cyan-300">
            LINE OA: @deu6776s • ตรวจสลิปอัตโนมัติ 24 ชม.
          </span>
        </div>
      </div>
    </section>
  );
}
