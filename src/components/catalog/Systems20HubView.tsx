"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  FolderArchive,
  Layers,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  type System20Group,
  buildLineOrderUrl,
} from "@/data/systems-20-catalog";

const GROUP_FILTERS: { id: "ALL" | System20Group; label: string }[] = [
  { id: "ALL", label: "ทั้งหมด (20 ระบบ)" },
  { id: "school", label: "ระบบโรงเรียน & การสอน (7)" },
  { id: "ai-os", label: "AI Agents & Personal OS (7)" },
  { id: "automation", label: "E-Commerce & Pro Engines (6)" },
];

const WAVE_BADGE: Record<number, { label: string; cls: string }> = {
  1: { label: "Wave 1 • Fast-Deploy", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  2: { label: "Wave 2 • School & Dashboard", cls: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  3: { label: "Wave 3 • AI OS & Bots", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  4: { label: "Wave 4 • Flagship Pro", cls: "bg-amber-50 text-amber-800 border-amber-200" },
};

function formatTHB(amount: number): string {
  return amount.toLocaleString("th-TH") + " ฿";
}

export function Systems20HubView() {
  const [group, setGroup] = useState<"ALL" | System20Group>("ALL");
  const [wave, setWave] = useState<number | "ALL">("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYSTEMS_20_CATALOG.filter((item) => {
      if (group !== "ALL" && item.group !== group) return false;
      if (wave !== "ALL" && item.wave !== wave) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [group, wave, query]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 font-prompt text-slate-900 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-cyan-200/80 bg-gradient-to-br from-white via-slate-50 to-cyan-50/60 p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="relative max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1 text-xs font-bold text-cyan-800">
            <Cpu className="h-3.5 w-3.5 text-cyan-600" />
            <span>AiAon Tech • Complete 20-Systems Showcase</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            คลัง 20 ระบบ AI, Automation & ระบบโรงเรียนพร้อมใช้
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            ทุกระบบผ่านการคลีนโค้ด Zero-Leak 100% พร้อมคู่มือติดตั้ง 2 นาที + ข้อมูล Demo Data + ไฟล์ ZIP ส่งมอบผ่าน Google Drive อัตโนมัติ คลิกเข้าไปดูโครงสร้างไฟล์จริงและคู่มือตัวอย่างของแต่ละระบบได้เลยครับ
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              QA ผ่านครบ 20/20 ระบบ (0 Leaks)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <Layers className="h-4 w-4 text-cyan-600" />
              DIY โค้ด+คู่มือ 490–4,900 ฿
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <Wrench className="h-4 w-4 text-amber-600" />
              VIP Setup ติดตั้งให้ 1,490–14,900 ฿
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อระบบ, รหัส SKU (เช่น SCH-WPA-01, PRO-OMNI-01) หรือเทคโนโลยี..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {GROUP_FILTERS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                group === g.id
                  ? "border-cyan-600 bg-cyan-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-cyan-400"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", 1, 2, 3, 4] as const).map((w) => (
            <button
              key={String(w)}
              type="button"
              onClick={() => setWave(w)}
              className={`rounded-full border px-2.5 py-1 text-xs font-bold transition-all ${
                wave === w
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400"
              }`}
            >
              {w === "ALL" ? "ทุก Wave" : `W${w}`}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="mt-4 text-xs font-semibold text-slate-500">
        แสดง {filtered.length} จาก {SYSTEMS_20_CATALOG.length} ระบบ
      </p>

      {/* Grid */}
      <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const wBadge = WAVE_BADGE[item.wave] ?? WAVE_BADGE[1];
          return (
            <article
              key={item.sku}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400 hover:shadow-[0_14px_35px_rgba(6,182,212,0.14)]"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 font-mono text-xs font-bold text-cyan-800">
                    <Code2 className="h-3.5 w-3.5 text-cyan-600" />
                    {item.sku}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${wBadge.cls}`}>
                    {wBadge.label}
                  </span>
                </div>

                <Link href={`/systems/${item.sku}`} className="block">
                  <h2 className="text-lg font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-cyan-700">
                    {item.title}
                  </h2>
                </Link>
                <p className="mt-1.5 text-sm font-semibold text-cyan-700">{item.tagline}</p>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {item.shortDescription}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5">
                    <FolderArchive className="h-3.5 w-3.5 text-cyan-600" />
                    {item.filesInZip.length} ไฟล์ในแพ็ก ({item.zipSizeKb} KB)
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5">
                    {item.groupLabel}
                  </span>
                </div>

                <ul className="mt-3.5 space-y-1 border-t border-slate-100 pt-3">
                  {item.highlights.slice(0, 2).map((hl, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
                      <span className="line-clamp-2">{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                <Link
                  href={`/systems/${item.sku}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3.5 py-2.5 text-xs font-bold text-cyan-900 transition-all hover:bg-cyan-100"
                >
                  <span>ดูรายละเอียดระบบ & โครงสร้างไฟล์เต็ม ({item.filesInZip.length} ไฟล์)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={buildLineOrderUrl(item, "DIY")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>DIY {formatTHB(item.diyPriceTHB)}</span>
                  </a>
                  <a
                    href={buildLineOrderUrl(item, "VIP")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105"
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
    </div>
  );
}
