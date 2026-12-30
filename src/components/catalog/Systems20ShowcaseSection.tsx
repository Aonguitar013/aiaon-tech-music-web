"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  FolderArchive,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  type System20Product,
  buildLineOrderUrl,
} from "@/data/systems-20-catalog";
import {
  CATEGORY_VISUAL_DNA,
  getSystemHeroVisual,
} from "@/data/systems-20-visuals";

interface Systems20ShowcaseSectionProps {
  pagePath: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

function formatTHB(amount: number): string {
  return amount.toLocaleString("th-TH") + " ฿";
}

function ProductCard({ item }: { item: System20Product }) {
  const dna = CATEGORY_VISUAL_DNA[item.group];
  const hero = getSystemHeroVisual(item.sku);
  const diyUrl = buildLineOrderUrl(item, "DIY");
  const vipUrl = buildLineOrderUrl(item, "VIP");

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${dna.cardHoverBorderCls}`}
    >
      <div>
        {/* Real UI Thumbnail Preview */}
        <Link
          href={`/systems/${item.sku}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100"
        >
          {hero && (
            <img
              src={hero.src}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )}
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold shadow-xs backdrop-blur-xs ${dna.skuBadgeCls}`}
            >
              <Code2 className="h-3 w-3" />
              {item.sku}
            </span>
            {hero?.hasMobile && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                <Smartphone className="h-3 w-3 text-cyan-300" />
                คอม + มือถือ
              </span>
            )}
          </div>
        </Link>

        {/* Clean Card Body (Zero Wall of Text) */}
        <div className="p-5 pb-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${dna.badgeCls}`}
            >
              {dna.shortLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <FolderArchive className="h-3 w-3" />
              {item.filesInZip.length} ไฟล์
            </span>
          </div>

          <Link href={`/systems/${item.sku}`} className="block">
            <h3 className="font-prompt text-base font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-slate-700 sm:text-lg">
              {item.title}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 font-prompt text-xs leading-relaxed text-slate-600 sm:text-sm">
            {item.tagline}
          </p>
        </div>
      </div>

      {/* Pricing & Actions */}
      <div className="mt-5 space-y-2.5 border-t border-slate-100 p-5 pt-4">
        <Link
          href={`/systems/${item.sku}`}
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-prompt text-xs font-bold text-slate-800 transition-all hover:border-slate-300 hover:bg-slate-100"
        >
          <span>ดูหน้าจอจริง & รายละเอียดระบบ</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={diyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-3 py-2 font-prompt text-xs font-bold shadow-2xs transition-all ${dna.primaryBtnCls}`}
          >
            <MessageCircle className={`h-3.5 w-3.5 shrink-0 ${dna.primaryBtnIconCls}`} />
            <span>DIY {formatTHB(item.diyPriceTHB)}</span>
          </a>
          <a
            href={vipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 font-prompt text-xs font-bold text-white shadow-2xs transition-all hover:brightness-105"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>VIP {formatTHB(item.vipPriceTHB)}</span>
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
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-[#FAF8F5] to-blue-50/40 p-6 shadow-xs sm:p-8 lg:p-10">
        {/* Header */}
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-800">
              <Cpu className="h-3.5 w-3.5 text-blue-600" />
              <span>AiAon Tech • Visual Systems Showcase</span>
            </div>
            <h2 className="font-prompt text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {sectionTitle || "คลังระบบพร้อมใช้ & ซอร์สโค้ดอัตโนมัติ (DIY / VIP Setup)"}
            </h2>
            <p className="mt-2 font-prompt text-sm leading-relaxed text-slate-600">
              {sectionSubtitle ||
                "ดูภาพหน้าจอจริงก่อนตัดสินใจ เลือกได้ทั้งแบบ DIY โค้ดพร้อมคู่มือ 2 นาที หรือ VIP Setup ครูอ้นติดตั้งให้พร้อมใช้ 100% ไม่มีค่ารายเดือน"}
            </p>
          </div>

          {/* Wave filter pills */}
          {availableWaves.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedWave("ALL")}
                className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                  selectedWave === "ALL"
                    ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                ทั้งหมด ({pageItems.length})
              </button>
              {availableWaves.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWave(w)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                    selectedWave === w
                      ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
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
              ? "max-w-md grid-cols-1"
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
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-xs text-slate-700">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              ผ่านการตรวจคลีนโค้ด Zero-Leak 100% ทุกชุด • ใช้ได้บนคอม/Google Workspace ของคุณเองตลอดชีพ
            </span>
          </div>
          <Link
            href="/systems"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-300 bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-800"
          >
            <span>ดูครบทั้ง 20 ระบบ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
