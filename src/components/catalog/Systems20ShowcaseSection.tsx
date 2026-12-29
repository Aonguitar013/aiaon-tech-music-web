"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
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
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  2: {
    label: "Wave 2 • School & Dashboard",
    cls: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  3: {
    label: "Wave 3 • AI OS & Bots",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  4: {
    label: "Wave 4 • Flagship Pro",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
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
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400 hover:shadow-[0_14px_35px_rgba(6,182,212,0.14)]">
      {/* Top badges */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 font-mono text-xs font-bold tracking-wide text-cyan-800">
            <Code2 className="h-3.5 w-3.5 text-cyan-600" />
            {item.sku}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${wave.cls}`}
          >
            {wave.label}
          </span>
        </div>

        {/* Title & tagline */}
        <Link href={`/systems/${item.sku}`} className="block">
          <h3 className="font-prompt text-lg font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-cyan-700">
            {item.title}
          </h3>
        </Link>
        <p className="mt-2 font-prompt text-sm font-semibold text-cyan-700">
          {item.tagline}
        </p>
        <p className="mt-2.5 font-prompt text-xs leading-relaxed text-slate-600">
          {item.shortDescription}
        </p>

        {/* Tech stack pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.techStack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Key highlights */}
        <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5">
          {item.highlights.slice(0, expanded ? item.highlights.length : 3).map((hl, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 font-prompt text-xs leading-relaxed text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
              <span>{hl}</span>
            </li>
          ))}
        </ul>

        {/* Expandable Gold Standard 6-file package breakdown */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3.5 inline-flex items-center gap-1.5 font-prompt text-xs font-semibold text-cyan-700 transition-colors hover:text-cyan-900"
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
          <div className="mt-3 rounded-xl border border-cyan-200 bg-cyan-50/60 p-3.5">
            <p className="mb-2 flex items-center gap-1.5 font-prompt text-xs font-bold text-cyan-900">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              มาตรฐานส่งมอบ Gold Standard ({item.zipFile} • {item.zipSizeKb} KB)
            </p>
            <ul className="space-y-1 text-[11px] leading-relaxed text-slate-700">
              {GOLD_STANDARD_ITEMS.map((g) => (
                <li key={g} className="flex items-start gap-1.5">
                  <span className="font-bold text-emerald-600">✓</span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 2-Tier Pricing & LINE OA Order CTAs */}
      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
        <div className="grid grid-cols-2 gap-2.5">
          {/* DIY Tier */}
          <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-3">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-800">
              <Layers className="h-3 w-3 text-cyan-600" />
              <span>DIY โค้ด+คู่มือ 2 นาที</span>
            </div>
            <div className="mt-1 font-prompt text-lg font-extrabold text-slate-900">
              {formatTHB(item.diyPriceTHB)}
            </div>
            <p className="text-[10px] font-medium text-slate-600">จ่ายครั้งเดียว ใช้ตลอดชีพ</p>
          </div>

          {/* VIP Setup Tier */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800">
              <Wrench className="h-3 w-3 text-amber-600" />
              <span>VIP Setup ติดตั้งให้</span>
            </div>
            <div className="mt-1 font-prompt text-lg font-extrabold text-amber-900">
              {formatTHB(item.vipPriceTHB)}
            </div>
            <p className="text-[10px] font-medium text-amber-800/80">ครูอ้นเซ็ตระบบพร้อมใช้ 100%</p>
          </div>
        </div>

        <Link
          href={`/systems/${item.sku}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3.5 py-2 font-prompt text-xs font-bold text-cyan-900 transition-all hover:bg-cyan-100"
        >
          <span>ดูรายละเอียดระบบ & โครงสร้างไฟล์เต็ม ({item.filesInZip.length} ไฟล์)</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={diyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-3.5 py-2.5 font-prompt text-xs font-bold text-white shadow-sm transition-all hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>สั่งซื้อ DIY ({formatTHB(item.diyPriceTHB)})</span>
          </a>
          <a
            href={vipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2.5 font-prompt text-xs font-bold text-white shadow-sm transition-all hover:brightness-105"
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
      <div className="relative overflow-hidden rounded-3xl border border-cyan-200/80 bg-gradient-to-br from-white via-slate-50/95 to-cyan-50/40 p-6 shadow-[0_12px_45px_rgba(15,23,42,0.08)] sm:p-8 lg:p-10">
        {/* Soft decorative ambient accents */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-blue-300/15 blur-3xl" />

        {/* Header */}
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1 text-xs font-bold text-cyan-800">
              <Cpu className="h-3.5 w-3.5 text-cyan-600" />
              <span>AiAon Tech Release Catalog • มาตรฐาน Gold Standard</span>
            </div>
            <h2 className="font-prompt text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {sectionTitle || "คลังระบบพร้อมใช้ & ซอร์สโค้ดอัตโนมัติ (DIY / VIP Setup)"}
            </h2>
            <p className="mt-2 font-prompt text-sm leading-relaxed text-slate-600">
              {sectionSubtitle ||
                "เลือกได้ 2 รูปแบบ: ซื้อซอร์สโค้ดพร้อมคู่มือติดตั้ง 2 นาที + ข้อมูล Demo (DIY) หรือให้ครูอ้นติดตั้งและตั้งค่าให้พร้อมใช้งานจริง 100% (VIP Setup) สั่งซื้อผ่าน LINE OA @deu6776s ตรวจสลิปและส่งลิงก์ดาวน์โหลดอัตโนมัติตลอด 24 ชม."}
            </p>
          </div>

          {/* Wave filter pills */}
          {availableWaves.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedWave("ALL")}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                  selectedWave === "ALL"
                    ? "border-cyan-600 bg-cyan-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-cyan-400 hover:text-cyan-700"
                }`}
              >
                ทั้งหมด ({pageItems.length})
              </button>
              {availableWaves.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWave(w)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                    selectedWave === w
                      ? "border-cyan-600 bg-cyan-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-cyan-400 hover:text-cyan-700"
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
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-xs text-slate-700">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>
              ผ่านการตรวจคลีนโค้ด Zero-Leak 100% ทุกชุด • ใช้ได้บนคอม/Google Workspace ของคุณเองตลอดชีพ
            </span>
          </div>
          <Link
            href="/systems"
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300 bg-cyan-50 px-3.5 py-1.5 text-xs font-bold text-cyan-900 transition-colors hover:bg-cyan-100"
          >
            <span>ดูครบทั้ง 20 ระบบ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
