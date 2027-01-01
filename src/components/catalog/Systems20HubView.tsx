"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  FolderArchive,
  Layers,
  MessageCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  type System20Group,
  buildLineOrderUrl,
} from "@/data/systems-20-catalog";
import {
  CATEGORY_VISUAL_DNA,
  getSystemHeroVisual,
} from "@/data/systems-20-visuals";
import { B2bSchoolChampionKit } from "@/components/catalog/B2bSchoolChampionKit";

const HIDDEN_FROM_FEATURED_SKUS = new Set([
  "SCH-SNOTE-01",
  "SCH-MQUEST-01",
  "AUTO-CMD-01",
  "AIOS-SYNC-01",
  "PRO-SUNO-01",
  "PRO-QUANT-01",
]);
const FEATURED_SYSTEMS = SYSTEMS_20_CATALOG.filter(
  (item) => !HIDDEN_FROM_FEATURED_SKUS.has(item.sku)
);

const GROUP_FILTERS: { id: "ALL" | System20Group; label: string }[] = [
  { id: "ALL", label: `ทั้งหมด (${FEATURED_SYSTEMS.length} ระบบเด่น)` },
  {
    id: "school",
    label: `ระบบโรงเรียน & การสอน (${FEATURED_SYSTEMS.filter((i) => i.group === "school").length})`,
  },
  {
    id: "ai-os",
    label: `AI Agents & Personal OS (${FEATURED_SYSTEMS.filter((i) => i.group === "ai-os").length})`,
  },
  {
    id: "automation",
    label: `E-Commerce & Pro Engines (${FEATURED_SYSTEMS.filter((i) => i.group === "automation").length})`,
  },
];

function formatTHB(amount: number): string {
  return amount.toLocaleString("th-TH") + " ฿";
}

export function Systems20HubView() {
  const [group, setGroup] = useState<"ALL" | System20Group>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FEATURED_SYSTEMS.filter((item) => {
      if (group !== "ALL" && item.group !== group) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [group, query]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 font-prompt text-slate-900 sm:px-6 lg:px-8">
      {/* Clean Warm Editorial Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-[#FAF8F5] to-blue-50/50 p-6 shadow-xs sm:p-10">
        <div className="relative max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-800">
            <Cpu className="h-3.5 w-3.5 text-blue-600" />
            <span>AiAon Tech • Complete 20-Systems Visual Storefront</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            คลัง 20 ระบบ AI, Automation & ระบบโรงเรียนพร้อมใช้
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            ดูภาพหน้าจอจริงครบทั้ง 20 ระบบก่อนตัดสินใจ — ผ่านการคลีนโค้ด Zero-Leak 100% พร้อมคู่มือติดตั้งภาษาไทย 2 นาที + ข้อมูล Demo Data และลิงก์รับไฟล์อัตโนมัติ
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              ภาพงานจริง + QA ครบ 20/20 ระบบ
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <Layers className="h-4 w-4 text-blue-600" />
              DIY โค้ด+คู่มือ 0–3,900 ฿
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <Wrench className="h-4 w-4 text-amber-600" />
              VIP Setup ติดตั้งให้ 590–12,900 ฿
            </span>
          </div>
        </div>
      </div>

      {/* Search & Category Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อระบบ, รหัส SKU (เช่น SCH-FLEET-01, PRO-OMNI-01) หรือเทคโนโลยี..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {GROUP_FILTERS.map((g) => {
            const activeCls =
              g.id === "ALL"
                ? "border-slate-900 bg-slate-900 text-white"
                : CATEGORY_VISUAL_DNA[g.id].hubFilterActiveCls;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                  group === g.id
                    ? activeCls
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="mt-4 text-xs font-semibold text-slate-500">
        แสดง {filtered.length} จาก {FEATURED_SYSTEMS.length} ระบบแนะนำ
      </p>

      {/* Visual Storefront Grid */}
      <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const dna = CATEGORY_VISUAL_DNA[item.group];
          const hero = getSystemHeroVisual(item.sku);
          return (
            <article
              key={item.sku}
              className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${dna.cardHoverBorderCls}`}
            >
              <div>
                {/* Real UI Thumbnail Preview */}
                <Link
                  href={`/systems/${item.sku}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100"
                >
                  {hero ? (
                    <img
                      src={hero.src}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : null}
                  {/* Floating SKU + Mobile-Ready Badges */}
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

                {/* Clean Card Body */}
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
                    <h2 className="text-base font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-slate-700 sm:text-lg">
                      {item.title}
                    </h2>
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.tagline}
                  </p>
                </div>
              </div>

              {/* Clean Footer Actions */}
              <div className="mt-5 space-y-2.5 border-t border-slate-100 p-5 pt-4">
                <Link
                  href={`/systems/${item.sku}`}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-all hover:border-slate-300 hover:bg-slate-100"
                >
                  <span>ดูหน้าจอจริง & รายละเอียดระบบ</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={buildLineOrderUrl(item, "DIY")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold shadow-2xs transition-all ${dna.primaryBtnCls}`}
                  >
                    <MessageCircle className={`h-3.5 w-3.5 shrink-0 ${dna.primaryBtnIconCls}`} />
                    <span>DIY {formatTHB(item.diyPriceTHB)}</span>
                  </a>
                  <a
                    href={buildLineOrderUrl(item, "VIP")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-white shadow-2xs transition-all hover:brightness-105"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>VIP {formatTHB(item.vipPriceTHB)}</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* B2B School Champion Kit (OBEC Procurement 2568-2570) */}
      <B2bSchoolChampionKit />
    </div>
  );
}
