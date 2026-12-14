"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarClock,
  Cat,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  Layers,
  MessageCircle,
  PencilLine,
  Radar,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  X,
} from "lucide-react";
import {
  ARENA_CATEGORY_TABS,
  ARENA_FAQ_ITEMS,
  EXAM_ARENAS_CATALOG,
  type ArenaCategoryId,
  type ExamArenaItem,
} from "@/data/examArenasCatalog";
import {
  ARENA_EXAM_SCHEDULES,
  computeBangkokCountdown,
} from "@/data/examCountdownCalendar";
import { ArenaQuickPreviewModal } from "./ArenaQuickPreviewModal";
import { ExamCountdownBoard } from "./ExamCountdownBoard";

const LINE_OA_URL = "https://line.me/R/ti/p/@deu6776s";

export function ArenasHubClient() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<ArenaCategoryId>("all");
  const [previewArena, setPreviewArena] = useState<ExamArenaItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredArenas = useMemo(() => {
    if (activeCategory === "all") return EXAM_ARENAS_CATALOG;
    return EXAM_ARENAS_CATALOG.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const fadeUp = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <div className="w-full overflow-x-clip bg-[#F8FAFC] text-[#1E293B]">
      {/* =================================================================
          ZONE 1: EDITORIAL HERO SECTION
      ================================================================= */}
      <section
        id="arenas-hero"
        className="relative bg-[#FAF8F5] border-b border-[#E2E8F0] pt-8 pb-14 sm:pt-12 sm:pb-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Copy */}
            <motion.div
              {...fadeUp}
              className="lg:col-span-6 space-y-6"
            >
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0] shadow-[0_4px_12px_rgba(15,23,42,0.04)] max-w-full">
                <img
                  src="/brand/aiaon-tech-mark.svg"
                  alt="AiAon Tech"
                  className="w-5 h-5 shrink-0 object-contain"
                />
                <span className="text-xs font-bold tracking-wide text-[#0F172A] truncate">
                  AIAON EXAM ARENA UNIVERSE • 10 สนามสอบ • 5,240 ข้อสอบ 4 มิติ
                </span>
              </div>

              {/* H1 Headline */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#0F172A] leading-[1.18] tracking-tight font-prompt">
                  ซ้อมสอบให้เหมือนลงสนามจริง
                </h1>
                <p className="text-lg sm:text-xl font-semibold text-[#2563EB] leading-snug">
                  จับจุดหลอกครบ 4 มิติ • ฝนกระดาษ OMR 2B • ดวลไต่แรงก์ 1v1
                </p>
              </div>

              {/* Subheadline */}
              <p className="text-base text-[#475569] leading-relaxed max-w-xl">
                เลิกเสียเวลาอ่านเฉลยแบบท่องจำ รวม 10 สนามซ้อมสอบออนไลน์ที่ออกแบบโดยครูตัวจริง มี{" "}
                <strong className="text-[#0F172A] font-semibold">
                  แก๊ง 10 แมวติวเตอร์ AI
                </strong>{" "}
                คอยอธิบาย 24 ชม. ทดลองซ้อมฟรีได้ทันทีทุกสนาม{" "}
                <strong className="text-[#0F172A] font-semibold">
                  บัญชีเดียวใช้ได้ครบทั้งจักรวาล
                </strong>
              </p>

              {/* Dual CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection("arena-finder")}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(15,23,42,0.14)] transition-colors cursor-pointer"
                >
                  <span>เลือกสนามสอบของคุณ (10 สนาม)</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("exam-countdown")}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-white hover:bg-[#FFF7ED] text-[#0F172A] border border-[#FED7AA] text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CalendarClock className="w-4 h-4 text-[#C2410C]" />
                  <span>นับถอยหลังวันสอบ 10 สนาม</span>
                </button>
              </div>
            </motion.div>

            {/* Right Hero Visual: Interactive SaaS Browser Window Mockup */}
            <motion.div
              {...fadeUp}
              className="lg:col-span-6 relative"
            >
              <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_18px_44px_rgba(15,23,42,0.08)] overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FCA5A5]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FCD34D]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#86EFAC]" />
                  </div>
                  <div className="flex-1 max-w-[260px] mx-auto px-3 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#475569] text-center truncate">
                    www.aiaon.tech/KruRank
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-xs font-semibold">
                    LIVE
                  </span>
                </div>

                {/* Browser Inner UI */}
                <div className="p-4 sm:p-5 space-y-4">
                  {/* OMR 2B Live Simulator Bar */}
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-xl bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                          <PencilLine className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0F172A] truncate">
                            OMR 2B Live Simulator
                          </div>
                          <div className="text-xs text-[#475569] truncate">
                            ตรวจใบคำตอบทันที • จับเวลาจริง
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A] text-xs font-bold tabular-nums">
                        ⏱ 42:18
                      </span>
                    </div>

                    {/* Bubble Answer Rows */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { num: "01", ans: "ข", ok: true },
                        { num: "02", ans: "ค", ok: true },
                        { num: "03", ans: "ก", ok: false },
                        { num: "04", ans: "ง", ok: true },
                      ].map((row) => (
                        <div
                          key={row.num}
                          className={`flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs font-semibold tabular-nums ${
                            row.ok
                              ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                              : "bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]"
                          }`}
                        >
                          <span>ข้อ {row.num}</span>
                          <span className="inline-flex items-center gap-1">
                            ({row.ans})
                            {row.ok ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <X className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4-Dimension Explanation Card */}
                  <div className="rounded-2xl bg-[#FAF8F5] border border-[#FDE68A] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#78350F]">
                        <Target className="w-3.5 h-3.5 text-[#D97706]" />
                        เฉลย 4 มิติชี้จุดหลอก (ข้อ 03)
                      </span>
                      <span className="text-xs font-semibold text-[#166534] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                        เฉลย: ข
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1E293B]">
                      <div className="bg-white rounded-xl p-2.5 border border-[#E2E8F0]">
                        <span className="font-bold text-[#166534]">✓ ทำไมถูก:</span>{" "}
                        อ้างอิง พ.ร.บ. ฉบับแก้ไขล่าสุด
                      </div>
                      <div className="bg-white rounded-xl p-2.5 border border-[#E2E8F0]">
                        <span className="font-bold text-[#BE123C]">✕ จุดหลอก:</span>{" "}
                        ตัวเลือก ก สลับคำว่า &ldquo;ต้อง&rdquo; กับ &ldquo;อาจ&rdquo;
                      </div>
                    </div>
                  </div>

                  {/* Floating 1v1 Ranked Division + Mascots Strip */}
                  <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
                        <Swords className="w-3.5 h-3.5 text-[#2563EB]" />
                        1v1 Ranked Division
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] tracking-wide">
                        🥉 🥈 🥇 💎 👑{" "}
                        <span className="text-xs font-semibold text-[#2563EB]">
                          +5 RP Giant Killer
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center -space-x-2">
                      <img
                        src="/krurank/assets/cat-tutor.webp"
                        alt="แม่ใหญ่ AI — KruRank"
                        className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs bg-white"
                      />
                      <img
                        src="/icpro/assets/cat-tutor.webp"
                        alt="พี่พอร์ต AI — ICPro"
                        className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs bg-white"
                      />
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-[#BFDBFE] text-xs font-bold text-[#2563EB]">
                        +6
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Trust Metrics Strip (4 Real Numbers) */}
          <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                value: "5,240+",
                label: "ข้อสอบ 4 มิติชี้จุดหลอก",
                sub: "อัปเดตตรงแนวสนามจริงทุกข้อ",
              },
              {
                value: "10 สนาม",
                label: "ครอบคลุมสอบเข้า–บรรจุ–ก.ล.ต.",
                sub: "1 บัญชีใช้ได้ครบทั้งจักรวาล",
              },
              {
                value: "3 วินาที",
                label: "ตรวจสลิปอัตโนมัติ 5 ชั้น",
                sub: "ปลดล็อก PRO ทันที 24 ชม.",
              },
              {
                value: "100%",
                label: "ทดลองซ้อมฟรีได้ทุกสนาม",
                sub: "ไม่ต้องผูกบัตรเครดิต",
              },
            ].map((stat) => (
              <div
                key={stat.value}
                className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-4 sm:p-5"
              >
                <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums font-prompt">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm font-semibold text-[#1E293B]">
                  {stat.label}
                </div>
                <div className="mt-0.5 text-xs text-[#475569]">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 1.5: LIVE EXAM COUNTDOWN BOARD (10 ARENAS)
      ================================================================= */}
      <ExamCountdownBoard />

      {/* =================================================================
          ZONE 2: INTERACTIVE ARENA FINDER & 10-ARENA SHOWCASE GRID
      ================================================================= */}
      <section id="arena-finder" className="py-14 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="max-w-3xl space-y-3 mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#2563EB]">
              <Layers className="w-3.5 h-3.5" />
              เลือกสนามสอบที่ใช่สำหรับคุณ
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              ศูนย์รวม 10 สนามซ้อมสอบออนไลน์ AiAon Tech
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              เลือกหมวดหมู่ที่กำลังเตรียมสอบด้านล่าง ทุกสนามเปิดให้ทดลองซ้อมฟรี 15 ข้อ/วัน พร้อมใบฝน OMR 2B และเฉลย 4 มิติทันที
            </p>
          </div>

          {/* Category Filter Pills */}
          <div
            role="tablist"
            aria-label="กรองสนามซ้อมสอบตามหมวดหมู่"
            className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-8"
          >
            {ARENA_CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer border ${
                    isActive
                      ? "bg-[#0F172A] text-white border-[#0F172A] shadow-[0_8px_18px_rgba(15,23,42,0.12)]"
                      : "bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#94A3B8] hover:bg-[#FAF8F5]"
                  }`}
                >
                  <span aria-hidden="true">{tab.emoji}</span>
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    {tab.id === "all" ? `${tab.count} สนาม` : tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 8-Arena Showcase Grid (2 Columns Desktop, 1 Column Mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredArenas.map((arena) => (
              <motion.article
                key={arena.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group relative flex flex-col justify-between rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)] hover:border-[#CBD5E1] transition-all overflow-hidden"
              >
                {/* 1. Top Accent Ribbon */}
                <div
                  className="h-2 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${arena.accentHex}, ${arena.secondaryHex})`,
                  }}
                />

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-4">
                    {/* Header Row: Mascot + Badges + Question Count */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 bg-[#FAF8F5] shadow-xs"
                          style={{ borderColor: arena.accentHex }}
                        >
                          <img
                            src={arena.mascotImage}
                            alt={`มาสคอต ${arena.mascotName} ประจำสนาม ${arena.name}`}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border"
                              style={{
                                backgroundColor: arena.softBgHex,
                                borderColor: arena.softBorderHex,
                                color: arena.accentHex,
                              }}
                            >
                              {arena.categoryLabel}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                              {arena.statusBadge}
                            </span>
                          </div>
                          {/* 2. Arena Name + URL Path */}
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                              {arena.name}
                            </h3>
                            <span className="text-xs font-mono font-medium text-[#475569]">
                              {arena.slugPath}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Question Bank Pill */}
                      <div className="shrink-0 text-right hidden sm:block">
                        <div
                          className="text-lg font-bold tabular-nums"
                          style={{ color: arena.accentHex }}
                        >
                          {arena.questionCount.toLocaleString("th-TH")} ข้อ
                        </div>
                        <div className="text-xs text-[#475569]">
                          {arena.questionBreakdown}
                        </div>
                      </div>
                    </div>

                    {/* Full Title + Mobile Question Breakdown */}
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {arena.fullTitle}
                      </p>
                      <p className="text-xs font-semibold sm:hidden tabular-nums" style={{ color: arena.accentHex }}>
                        คลังข้อสอบ {arena.questionCount.toLocaleString("th-TH")} ข้อ ({arena.questionBreakdown})
                      </p>
                      {(() => {
                        const sched = ARENA_EXAM_SCHEDULES[arena.id];
                        if (!sched) return null;
                        const cd = mounted
                          ? computeBangkokCountdown(sched.targetDate, sched.targetTime)
                          : null;
                        return (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-xs font-semibold text-[#9A3412]">
                              <CalendarClock className="w-3.5 h-3.5 shrink-0 text-[#C2410C]" />
                              <span>{sched.examDateThai}</span>
                            </span>
                            {cd && !cd.isPast && (
                              <span
                                className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-bold tabular-nums text-white"
                                style={{ backgroundColor: arena.accentHex }}
                              >
                                อีก {cd.days} วัน
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* 3. Pain-Point Hook */}
                    <p className="text-sm text-[#475569] leading-relaxed bg-[#FAF8F5] border border-[#E2E8F0] rounded-2xl px-3.5 py-2.5">
                      {arena.painPointHook}
                    </p>

                    {/* 4. 3 Killer Specs */}
                    <ul className="space-y-2">
                      {arena.killerFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-[#1E293B]"
                        >
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: arena.accentHex }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* 5. Mascot Tutor Tag */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]">
                        <span aria-hidden="true">🐱</span>
                        ติวเตอร์ประจำสนาม:{" "}
                        <strong style={{ color: arena.accentHex }}>
                          {arena.mascotName} AI
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded-full">
                        ทดลองฟรี 15 ข้อ/วัน
                      </span>
                    </div>
                  </div>

                  {/* Bottom Pricing + Dual CTAs */}
                  <div className="space-y-3.5 pt-4 border-t border-[#E2E8F0]">
                    {/* 6. Transparent Price Pill */}
                    <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#475569]">
                          แพ็กเกจ PRO (30 / 90 / 365 วัน)
                        </span>
                        <span className="text-sm sm:text-base font-bold text-[#0F172A] tabular-nums">
                          <span style={{ color: arena.accentHex }}>
                            {arena.pricing.days30}฿
                          </span>{" "}
                          / {arena.pricing.days90}฿ / {arena.pricing.days365}฿
                        </span>
                      </div>
                      {arena.pricing.note && (
                        <div className="text-xs font-medium text-[#78350F] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-2.5 py-1 inline-block">
                          {arena.pricing.note}
                        </div>
                      )}
                    </div>

                    {/* 7. Two Real CTA Buttons (min-h-[44px]) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <a
                        href={arena.slugPath}
                        className="min-h-[44px] px-4 py-2.5 rounded-2xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs hover:opacity-95 transition-opacity"
                        style={{ backgroundColor: arena.accentHex }}
                      >
                        <span>เข้าซ้อมฟรีทันที</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreviewArena(arena)}
                        className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FAF8F5] text-[#0F172A] border border-[#CBD5E1] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>ดูรายละเอียด &amp; แพ็ก PRO</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 3: BENTO GRID — 6 พลังลับของ Exam Arena Engine V2.5
      ================================================================= */}
      <section
        id="engine-features"
        className="py-14 sm:py-20 bg-[#FAF8F5] border-y border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A]">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
              EXAM ARENA ENGINE V2.5
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              6 พลังลับที่ทำให้ซ้อมที่นี่ โหดกว่าอ่านหนังสือ 10 เท่า
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              ทุกสนามทั้ง 10 สนามขับเคลื่อนด้วย Engine เดียวกันมาตรฐานระดับโปรดักชัน — ไม่ใช่แค่เว็บกดช้อยส์ธรรมดา
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Bento 1 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  🎯 เฉลย 4 มิติชี้จุดหลอกทุกข้อ
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  ไม่ใช่แค่บอกข้อถูก แต่บอกครบ: ทำไมข้อนี้ถูก / ทำไมข้ออื่นเป็นตัวลวง / แหล่งอ้างอิงกฎหมาย-สูตร / ทริคจำด่วน 3 วินาที
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1.5 rounded-xl bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  1. เหตุผลข้อถูก
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-[#FFF1F2] text-[#9F1239] border border-[#FECDD3]">
                  2. ชี้จุดตัวลวง
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                  3. อ้างอิงมาตรา/สูตร
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                  4. ทริคจำ 3 วิ
                </span>
              </div>
            </div>

            {/* Bento 2 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#166534] flex items-center justify-center">
                  <PencilLine className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  ✏️ กระดาษคำตอบ OMR 2B เสมือนห้องสอบจริง
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  จับเวลาถอยหลัง ฝนคำตอบ ปักธงข้ามข้อ และตรวจใบคำตอบสีเขียว/แดงทันทีที่ส่งกระดาษ ฝึกคุมสติและบริหารเวลาก่อนวันจริง
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-center justify-between text-xs font-semibold tabular-nums">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                    ก
                  </span>
                  <span className="w-6 h-6 rounded-full border border-[#CBD5E1] bg-white text-[#475569] flex items-center justify-center">
                    ข
                  </span>
                  <span className="w-6 h-6 rounded-full bg-[#166534] text-white flex items-center justify-center">
                    ค
                  </span>
                  <span className="w-6 h-6 rounded-full border border-[#CBD5E1] bg-white text-[#475569] flex items-center justify-center">
                    ง
                  </span>
                </div>
                <span className="text-[#166534]">84 / 100 ผ่านเกณฑ์</span>
              </div>
            </div>

            {/* Bento 3 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] flex items-center justify-center">
                  <Swords className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  ⚔️ ดวล 1v1 ไต่แรงก์ 5 ดิวิชั่น + ห้องดวลสด 6 หลัก
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  ชวนเพื่อนซ้อมพร้อมกันสดๆ หรือลงแรงก์ Bronze → Grandmaster มีโล่กันตก, Giant Killer +5 RP และข้อตัดสิน FINAL ×2
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-3 flex items-center justify-between text-xs font-bold">
                <span>🥉 🥈 🥇 💎 👑</span>
                <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                  FINAL ×2
                </span>
              </div>
            </div>

            {/* Bento 4 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-[#78350F] flex items-center justify-center">
                  <Cat className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  🐱 แก๊ง 10 แมวติวเตอร์ AI ถามตอบ 24 ชม.
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  งงข้อไหนกดถามพี่เหมียวได้ทันที อธิบายซ้ำแบบใจเย็น เข้าใจง่าย ไม่มีวันเหนื่อย เหมือนมีติวเตอร์ส่วนตัวนั่งข้างโต๊ะ
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-center gap-2.5">
                <img
                  src="/krurank/assets/cat-tutor.webp"
                  alt="แม่ใหญ่ AI"
                  loading="lazy"
                  className="w-9 h-9 rounded-full object-cover object-top border border-[#BFDBFE] shrink-0"
                />
                <p className="text-xs text-[#1E293B]">
                  &ldquo;ข้อนี้หลอกตรงคำว่า <strong>ภายใน 15 วัน</strong> นะลูก จริงๆ ต้อง 30 วันจ้า!&rdquo;
                </p>
              </div>
            </div>

            {/* Bento 5 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] text-[#5B21B6] flex items-center justify-center">
                  <Radar className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  📊 เรดาร์เจาะจุดอ่อน &amp; Study Streak
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  ระบบจำสถิติทุกข้อที่คุณทำผิด สะสมวันซ้อมต่อเนื่องรับรางวัลโบนัส และจัดข้อสอบซ่อมจุดอ่อนให้ตรงเป้าไม่เสียเวลาวนอ่านเรื่องที่เก่งแล้ว
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#0F172A] flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#EA580C]" />
                    Study Streak 14 วันติด
                  </span>
                  <span className="text-[#5B21B6] tabular-nums">แม่นยำ 88%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div className="h-full w-[88%] rounded-full bg-[#5B21B6]" />
                </div>
              </div>
            </div>

            {/* Bento 6 */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  🛡️ 1 บัญชี ซิงค์ข้ามเครื่อง + ตรวจสลิปออโต้ 3 วิ
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  ล็อกอิน LINE หรือ Google ครั้งเดียวใช้ได้ครบทั้ง 10 สนาม ระบบตรวจสลิป PromptPay 5 ชั้นเปิดสิทธิ์ PRO อัตโนมัติ 24 ชม. พร้อมทบวัน (Stacking) ไม่มีวันหาย
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-xl bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  LINE / Google SSO
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  PRO Stacking ทบวันได้
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 4: COMPARISON TABLE
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#2563EB]">
              <BookOpen className="w-3.5 h-3.5" />
              เทียบความคุ้มค่าแบบตรงไปตรงมา
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              อ่านหนังสือ / คอร์สติวทั่วไป vs สนามซ้อมสอบ AiAon Tech
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {/* Column 1: Books */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold text-[#475569]">
                    วิธีดั้งเดิม
                  </span>
                  <h3 className="text-xl font-bold text-[#0F172A] mt-1">
                    หนังสือรวมข้อสอบทั่วไป
                  </h3>
                  <div className="mt-2 text-lg font-bold text-[#475569] tabular-nums">
                    ~300–450฿ / เล่ม
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#475569]">
                  {[
                    "ไม่มีระบบจับเวลาและกระดาษ OMR 2B จริง",
                    "เฉลยสั้น บอกแค่ข้อ ก ข ค ง ไม่ชี้ตัวลวง",
                    "งงตรงไหนถามกลับทันทีไม่ได้",
                    "ไม่เก็บสถิติและไม่วิเคราะห์จุดอ่อนรายวิชา",
                    "ต้องจ่ายเงินซื้อก่อนจึงจะได้ลองเปิดทำ",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Column 2: Online Courses */}
            <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold text-[#475569]">
                    สายเรียนคลิปยาว
                  </span>
                  <h3 className="text-xl font-bold text-[#0F172A] mt-1">
                    คอร์สติวออนไลน์ทั่วไป
                  </h3>
                  <div className="mt-2 text-lg font-bold text-[#475569] tabular-nums">
                    ~1,500–5,900฿
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#475569]">
                  {[
                    "ราคาสูง หลักพันต่อหนึ่งสนามสอบ",
                    "นั่งฟังคลิปอย่างเดียว ไม่ค่อยได้ลงมือจับเวลาทำโจทย์",
                    "ไม่มีระบบดวล 1v1 หรือ Streak กระตุ้นวินัย",
                    "ถามคำถามต้องรอแอดมินหรือผู้สอนตอบข้ามวัน",
                    "ไม่มีระบบตรวจเกณฑ์ผ่านแยกหมวดอัตโนมัติ",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Column 3: AiAon Tech Highlight */}
            <div className="rounded-3xl bg-[#EFF6FF] border-2 border-[#2563EB] shadow-[0_14px_34px_rgba(37,99,235,0.12)] p-6 flex flex-col justify-between gap-5 relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#2563EB] text-white text-xs font-bold">
                    คุ้มค่าที่สุด • แนะนำ
                  </span>
                  <img
                    src="/brand/aiaon-tech-mark.svg"
                    alt="AiAon Tech"
                    className="w-6 h-6 object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0F172A]">
                    สนามซ้อมสอบ AiAon Tech
                  </h3>
                  <div className="mt-2 text-2xl font-bold text-[#2563EB] tabular-nums">
                    เริ่ม 99–199฿{" "}
                    <span className="text-xs font-semibold text-[#1E3A8A]">
                      (ทดลองฟรีได้ก่อนโอน 100%)
                    </span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#0F172A] font-medium">
                  {[
                    "ซ้อมจริง OMR 2B จับเวลา + ตรวจเกณฑ์ผ่านจริงทุกสนาม",
                    "เฉลย 4 มิติชี้จุดหลอก + แหล่งอ้างอิง + ทริคจำ 3 วิ",
                    "แก๊ง 10 แมวติวเตอร์ AI ถามตอบได้ 24 ชม.",
                    "ดวล 1v1 ไต่แรงก์ 5 ดิวิชั่น + เรดาร์เจาะจุดอ่อน",
                    "ทดลองซ้อมฟรี 15 ข้อ/วัน ทุกสนาม ไม่ต้องผูกบัตร!",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection("arena-finder")}
                className="min-h-[44px] w-full px-5 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>เลือกสนามสอบแล้วลองฟรีเลย</span>
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 5: SHOWCASE แก๊ง 10 แมวติวเตอร์ AI บ้านครูอ้น
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#FAF8F5] border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-xs font-bold text-[#78350F]">
              🐾 WARM AUTHENTICITY • MADE BY TEACHER AON
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              รู้จัก &ldquo;แก๊ง 10 แมวติวเตอร์ AI บ้านครูอ้น&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              สร้างจากแมวจริงบ้านครูอ้น เพื่อให้การอ่านหนังสือสอบไม่เหงาและไม่เครียดอีกต่อไป — แต่ละตัวมีคาแรกเตอร์และเชี่ยวชาญสนามสอบของตัวเองโดยเฉพาะ
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5">
            {EXAM_ARENAS_CATALOG.map((arena) => (
              <a
                key={arena.id}
                href={arena.slugPath}
                className="group rounded-3xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] p-4 flex flex-col items-center text-center transition-all"
              >
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-[3px] bg-[#FAF8F5] mb-3 transition-transform duration-200 group-hover:scale-105"
                  style={{ borderColor: arena.accentHex }}
                >
                  <img
                    src={arena.mascotImage}
                    alt={`${arena.mascotName} — แมวติวเตอร์ AI ประจำสนาม ${arena.name}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="text-base font-bold text-[#0F172A]">
                  {arena.mascotName}
                </div>
                <span
                  className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border"
                  style={{
                    backgroundColor: arena.softBgHex,
                    borderColor: arena.softBorderHex,
                    color: arena.accentHex,
                  }}
                >
                  {arena.name}
                </span>
                <p className="mt-2 text-xs text-[#475569] leading-snug">
                  {arena.mascotRole}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 6: 3 ขั้นตอนเริ่มซ้อมสอบใน 30 วินาที
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#166534]">
              ZERO-FRICTION ONBOARDING
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              3 ขั้นตอนเริ่มซ้อมสอบใน 30 วินาที
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: "01",
                title: "เลือกสนามสอบที่ตรงเป้า",
                desc: "เลือกสนามที่คุณกำลังเตรียมตัวจาก 10 สนามด้านบน กดเข้าเว็บได้ทันทีไม่ต้องลงแอปเพิ่ม",
                accent: "#2563EB",
              },
              {
                step: "02",
                title: "ลองซ้อมฟรีทันที 15 ข้อ/วัน",
                desc: "ทดลองฝนกระดาษ OMR 2B, ดวล 1v1 และอ่านเฉลย 4 มิติชี้จุดหลอกให้มั่นใจก่อนตัดสินใจ",
                accent: "#D97706",
              },
              {
                step: "03",
                title: "อยากซ้อมไม่อั้นค่อยอัปเกรด PRO",
                desc: "สแกน PromptPay → แนบสลิป → ระบบตรวจ 5 ชั้นปลดล็อกให้ใน 3 วินาที ไม่ต้องรอแอดมิน!",
                accent: "#166534",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-6 space-y-3"
              >
                <span
                  className="inline-flex items-center justify-center w-11 h-11 rounded-2xl text-white font-bold text-sm font-mono tabular-nums"
                  style={{ backgroundColor: item.accent }}
                >
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 7: FAQ 5 คำถามยอดฮิต (INTERACTIVE ACCORDION)
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#FAF8F5] border-t border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A]">
              คำถามที่พบบ่อย (FAQ)
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              เคลียร์ทุกข้อสงสัยก่อนเริ่มซ้อม
            </h2>
          </div>

          <div className="space-y-3">
            {ARENA_FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.03)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#0F172A]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#475569] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#2563EB]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 8: FINAL CONVERSION CTA BANNER + BRAND TRUST FOOTER
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#FDE68A] shadow-[0_14px_34px_rgba(15,23,42,0.06)] p-6 sm:p-10 text-center space-y-6">
            <div className="flex justify-center">
              <img
                src="/brand/aiaon-tech-lockup-tagline.svg"
                alt="AiAon Tech — Intelligent Technology. More Human Life."
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </div>

            <div className="max-w-2xl mx-auto space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-snug font-prompt">
                ทุกคะแนนที่เพิ่มขึ้นวันนี้ คืออนาคตที่คุณเลือกได้ — เริ่มซ้อมข้อแรกฟรีตอนนี้เลย
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                ทดลองซ้อมฟรีครบทั้ง 10 สนาม ไม่ต้องผูกบัตรเครดิต มีข้อสงสัยหรืออยากให้ครูอ้นแนะนำสนามที่เหมาะกับคุณ ทักมาคุยกันได้ตลอดครับ
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("arena-finder")}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>เลือกสนามสอบ &amp; ซ้อมฟรีทันที</span>
                <ArrowUp className="w-4 h-4" />
              </button>
              <a
                href={LINE_OA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05B34C] text-[#052E16] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>สอบถามครูอ้นทาง LINE @deu6776s</span>
              </a>
            </div>

            {/* Brand Trust Footer Strip */}
            <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#475569]">
              <span>พัฒนาโดยครูอ้น (นายจิรวัฒน์ เดชเส้ง)</span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <span>พร้อมเพย์ / SCB ชื่อบัญชีจริง (นายจิรวัฒน์ เดชเส้ง)</span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <div className="flex items-center gap-3">
                <Link
                  href="/refund"
                  className="font-semibold text-[#0F172A] underline underline-offset-2 hover:text-[#2563EB]"
                >
                  นโยบายคืนเงิน
                </Link>
                <span aria-hidden="true">•</span>
                <Link
                  href="/terms"
                  className="font-semibold text-[#0F172A] underline underline-offset-2 hover:text-[#2563EB]"
                >
                  เงื่อนไขการใช้งาน
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Preview Modal */}
      <ArenaQuickPreviewModal
        arena={previewArena}
        onClose={() => setPreviewArena(null)}
      />
    </div>
  );
}
