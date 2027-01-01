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
  CheckCircle2,
  ChevronDown,
  Flame,
  Layers,
  MessageCircle,
  PencilLine,
  Sparkles,
  Swords,
  Users,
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
  ARENA_SHORTNOTES,
  getShortNoteConfig,
} from "@/data/arena-shortnotes";
import {
  ARENA_SHORTNOTE_VOLUMES,
  getRelatedShortNoteVolumes,
} from "@/data/arena-shortnotes-volumes";
import {
  ARENA_EXAM_SCHEDULES,
  computeBangkokCountdown,
} from "@/data/examCountdownCalendar";
import {
  ArenaFeatureShowcase,
  type ShowcaseTabId,
} from "./ArenaFeatureShowcase";
import { ArenaQuickPreviewModal } from "./ArenaQuickPreviewModal";
import { ExamCountdownBoard } from "./ExamCountdownBoard";
import { ExamLawChanges2570Section } from "./ExamLawChanges2570Section";
import { MiniArenaRadarLab } from "./MiniArenaRadarLab";

const LINE_OA_URL = "https://line.me/R/ti/p/@deu6776s";

const HERO_DECK_IDS = [
  "krurank",
  "gorporpro",
  "tgatpro",
  "icpro",
  "policepro",
] as const;

export function ArenasHubClient() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<ArenaCategoryId>("all");
  const [previewArena, setPreviewArena] = useState<ExamArenaItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeShowcaseTab, setActiveShowcaseTab] =
    useState<ShowcaseTabId>("omr");
  const [heroDeckId, setHeroDeckId] =
    useState<(typeof HERO_DECK_IDS)[number]>("krurank");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalShortNotes = Object.keys(ARENA_SHORTNOTES).length;
  const totalShortNoteVolumes =
    totalShortNotes + Object.keys(ARENA_SHORTNOTE_VOLUMES).length;
  const totalArenas = EXAM_ARENAS_CATALOG.length;
  const totalQuestions = useMemo(
    () => EXAM_ARENAS_CATALOG.reduce((sum, a) => sum + a.questionCount, 0),
    []
  );

  const heroDeckArena = useMemo(
    () =>
      EXAM_ARENAS_CATALOG.find((a) => a.id === heroDeckId) ??
      EXAM_ARENAS_CATALOG[0],
    [heroDeckId]
  );

  const heroDeckShortNote = getShortNoteConfig(heroDeckArena.id);

  const filteredArenas = useMemo(() => {
    if (activeCategory === "all") return EXAM_ARENAS_CATALOG;
    return EXAM_ARENAS_CATALOG.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const fadeUp = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  const jumpToShowcaseTab = (tab: ShowcaseTabId) => {
    setActiveShowcaseTab(tab);
    scrollToSection("arena-feature-stage");
  };

  return (
    <div className="w-full overflow-x-clip bg-[#F8FAFC] text-[#1E293B]">
      {/* =================================================================
          ZONE 1: EDITORIAL HERO + INTERACTIVE MULTI-ARENA COMMAND DECK
      ================================================================= */}
      <section
        id="arenas-hero"
        className="relative bg-[#FAF8F5] border-b border-[#E2E8F0] pt-8 pb-14 sm:pt-12 sm:pb-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Editorial Copy */}
            <motion.div {...fadeUp} className="lg:col-span-6 space-y-6">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0] shadow-[0_4px_12px_rgba(15,23,42,0.04)] max-w-full">
                <img
                  src="/brand/aiaon-tech-mark.svg"
                  alt="AiAon Tech"
                  className="w-5 h-5 shrink-0 object-contain"
                />
                <span className="text-xs font-bold tracking-wide text-[#0F172A] sm:hidden">
                  AIAON ARENA • {totalArenas} สนาม •{" "}
                  {totalQuestions.toLocaleString("th-TH")}+ ข้อ
                </span>
                <span className="hidden sm:inline text-xs font-bold tracking-wide text-[#0F172A]">
                  AIAON EXAM ARENA UNIVERSE • {totalArenas} สนาม •{" "}
                  {totalQuestions.toLocaleString("th-TH")}+ ข้อสอบ 4 มิติ
                </span>
              </div>

              {/* H1 Headline */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] leading-[1.2] tracking-tight font-prompt">
                  ไม่ใช่แค่เว็บทำข้อสอบ{" "}
                  <span className="block sm:inline">
                    แต่คือ{" "}
                    <span className="text-[#2563EB]">
                      &ldquo;สนามจำลองสอบจริง&rdquo;
                    </span>
                  </span>
                </h1>
                <p className="text-base sm:text-lg font-semibold text-[#1E293B] leading-snug">
                  กระดาษ OMR 2B • ตีบอสจุดหลอก • ดวล 1v1 AI &amp; ห้องเพื่อน 6 หลัก • ชีตสรุปลายมือ GoodNotes
                </p>
              </div>

              {/* Subheadline */}
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                รวม {totalArenas} สนามซ้อมสอบออนไลน์ที่ออกแบบโดยครูตัวจริง มี{" "}
                <strong className="text-[#0F172A] font-semibold">
                  แก๊ง {totalArenas} แมวติวเตอร์ AI
                </strong>{" "}
                คอยชี้จุดหลอก 4 มิติและอธิบายซ้ำ 24 ชม. ทดลองซ้อมฟรีได้ทันทีทุกสนาม{" "}
                <strong className="text-[#0F172A] font-semibold">
                  1 บัญชีใช้ได้ครบทั้งจักรวาล
                </strong>
              </p>

              {/* Quick Feature Jump Chips */}
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: "✏️ ลองฝน OMR 2B",
                    tab: "omr" as ShowcaseTabId,
                  },
                  {
                    label: "📒 ดูชีตสรุปลายมือจริง",
                    tab: "shortnote" as ShowcaseTabId,
                  },
                  {
                    label: "⚔️ ดวล 1v1 AI",
                    tab: "duel-ai" as ShowcaseTabId,
                  },
                  {
                    label: "👥 ห้องเพื่อน 6 หลัก",
                    tab: "duel-friend" as ShowcaseTabId,
                  },
                  {
                    label: "👹 ตีบอสจุดหลอก",
                    tab: "boss-raid" as ShowcaseTabId,
                  },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => jumpToShowcaseTab(chip.tab)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] text-xs font-bold text-[#0F172A] transition-colors cursor-pointer shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
                  >
                    {chip.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("exam-countdown")}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] text-xs font-bold text-[#9A3412] transition-colors cursor-pointer shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
                >
                  ⏰ นับถอยหลังวันสอบ 2570
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("law-changes-2570")}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] text-xs font-bold text-[#9F1239] transition-colors cursor-pointer shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
                >
                  ⚖️ 6 กฎหมายเปลี่ยนใหม่ 2570
                </button>
              </div>

              {/* Dual CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection("arena-finder")}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(15,23,42,0.14)] transition-colors cursor-pointer"
                >
                  <span>เลือกสนามสอบของคุณ ({totalArenas} สนาม)</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("arena-feature-stage")}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  <span>ลองกดเล่น 6 โหมดด้านล่าง</span>
                </button>
              </div>
            </motion.div>

            {/* Right Hero Visual: Interactive Multi-Arena Command Deck */}
            <motion.div {...fadeUp} className="lg:col-span-6 relative">
              <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_20px_48px_rgba(15,23,42,0.09)] overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FCA5A5]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FCD34D]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#86EFAC]" />
                  </div>
                  <div className="flex-1 max-w-[260px] mx-auto px-3 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#475569] text-center truncate">
                    www.aiaon.tech{heroDeckArena.slugPath}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-[11px] font-bold shrink-0">
                    LIVE V2.5
                  </span>
                </div>

                {/* Live Arena Switcher Bar inside Browser */}
                <div className="px-4 pt-3.5 pb-2 bg-[#FAF8F5] border-b border-[#E2E8F0] flex items-center gap-1.5 overflow-x-auto">
                  {HERO_DECK_IDS.map((id) => {
                    const item = EXAM_ARENAS_CATALOG.find((a) => a.id === id);
                    if (!item) return null;
                    const isSelected = id === heroDeckId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setHeroDeckId(id)}
                        className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                          isSelected
                            ? "text-white shadow-xs"
                            : "bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]"
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: item.accentHex,
                                borderColor: item.accentHex,
                              }
                            : undefined
                        }
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>

                {/* Browser Inner 5-Zone Game Lobby Mini-Preview */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  {/* Arena Banner Header */}
                  <div
                    className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: heroDeckArena.softBgHex,
                      borderColor: heroDeckArena.softBorderHex,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={heroDeckArena.mascotImage}
                        alt={heroDeckArena.mascotName}
                        className="w-12 h-12 rounded-full object-cover object-top border-2 bg-white shrink-0"
                        style={{ borderColor: heroDeckArena.accentHex }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-[#0F172A] truncate">
                            {heroDeckArena.name}
                          </span>
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white shrink-0 tabular-nums"
                            style={{ backgroundColor: heroDeckArena.accentHex }}
                          >
                            {heroDeckArena.questionCount.toLocaleString("th-TH")}{" "}
                            ข้อ
                          </span>
                        </div>
                        <div className="text-xs text-[#475569] truncate">
                          ติวเตอร์ {heroDeckArena.mascotName} AI •{" "}
                          {heroDeckArena.questionBreakdown}
                        </div>
                      </div>
                    </div>
                    <a
                      href={heroDeckArena.slugPath}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] whitespace-nowrap inline-flex items-center gap-1 shrink-0"
                    >
                      <span>เข้าสนาม</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Interactive 4-Mode Mini Grid (Each Jumps to Live Stage!) */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToShowcaseTab("omr")}
                      className="rounded-2xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#E2E8F0] hover:border-[#A7F3D0] p-3 text-left transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46]">
                          <PencilLine className="w-3.5 h-3.5" /> OMR 2B
                        </span>
                        <span className="text-[11px] font-bold text-[#065F46] tabular-nums">
                          ⏱ 84:12
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {["ก", "ข", "ค", "ง"].map((c, idx) => (
                          <span
                            key={c}
                            className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                              idx === 1
                                ? "bg-[#0F172A] text-white"
                                : "bg-white border border-[#CBD5E1] text-[#64748B]"
                            }`}
                          >
                            {c}
                          </span>
                        ))}
                        <span className="ml-auto hidden sm:inline whitespace-nowrap text-[11px] font-bold text-[#166534]">
                          กดลองฝน →
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToShowcaseTab("boss-raid")}
                      className="rounded-2xl bg-[#FFF1F2]/70 hover:bg-[#FFF1F2] border border-[#FECDD3] p-3 text-left transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9F1239] whitespace-nowrap">
                          <Flame className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">ตีบอส</span>
                          <span className="hidden sm:inline">ตีบอสจุดหลอก</span>
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-bold text-[#BE123C] whitespace-nowrap shrink-0">
                          ❤️❤️❤️
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-2 w-full rounded-full bg-[#FECDD3] overflow-hidden">
                          <div className="h-full w-[42%] rounded-full bg-[#BE123C]" />
                        </div>
                        <div className="text-[11px] font-semibold text-[#9F1239] whitespace-nowrap">
                          <span className="sm:hidden">BOSS HP 42% →</span>
                          <span className="hidden sm:inline">
                            BOSS HP 42% • กดลองตี →
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToShowcaseTab("duel-ai")}
                      className="rounded-2xl bg-[#EFF6FF]/75 hover:bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-left transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] truncate">
                          <Swords className="w-3.5 h-3.5 shrink-0" /> ดวล 1v1 AI
                        </span>
                        <span className="text-[10px] font-bold text-[#78350F] bg-[#FEF3C7] px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
                          ×2
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#1E3A8A] truncate">
                        🥉🥈🥇💎👑 +5 RP
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToShowcaseTab("duel-friend")}
                      className="rounded-2xl bg-[#F5F3FF]/75 hover:bg-[#F5F3FF] border border-[#DDD6FE] p-3 text-left transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6D28D9] truncate">
                          <Users className="w-3.5 h-3.5 shrink-0" /> ห้องเพื่อน
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#5B21B6] whitespace-nowrap shrink-0">
                          #849206
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#5B21B6] truncate">
                        20 / 30 / 45 วิ • ซิงก์สด!
                      </div>
                    </button>
                  </div>

                  {/* Real Handwritten ShortNote Mini-Banner inside Command Deck */}
                  <button
                    type="button"
                    onClick={() => jumpToShowcaseTab("shortnote")}
                    className="w-full rounded-2xl bg-[#FFF7ED] hover:bg-[#FFEDD5]/70 border border-[#FED7AA] p-3 flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="w-12 h-16 rounded-xl overflow-hidden border border-[#FDBA74] bg-white shadow-xs shrink-0">
                      <img
                        src={
                          heroDeckShortNote?.previewImages[0] ??
                          "/shortnotes/krurank/page_01.webp"
                        }
                        alt="ตัวอย่างชีตสรุปลายมือสมุดสันห่วง"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9A3412]">
                        <BookOpen className="w-3.5 h-3.5" />
                        ชีตสรุปลายมือสมุดสันห่วง GoodNotes (ครบ {totalShortNotes} สนาม • {totalShortNoteVolumes} เล่ม!)
                      </div>
                      <div className="text-xs font-bold text-[#0F172A] truncate">
                        {heroDeckShortNote
                          ? heroDeckShortNote.shortTitle
                          : "สรุปจุดหลอก & โพย 5 นาทีสุดท้าย 9–10 หน้า A4"}
                      </div>
                      <div className="text-[11px] text-[#475569]">
                        กดดูภาพหน้าจริงแบบเต็มตา →
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-xl bg-[#C2410C] text-white text-xs font-bold tabular-nums">
                      PRO 39฿
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Trust Metrics Strip (4 Real Dynamic Numbers) */}
          <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                value: `${totalQuestions.toLocaleString("th-TH")}+`,
                label: "ข้อสอบ 4 มิติชี้จุดหลอก",
                sub: "อัปเดตตรงแนวสนามจริงทุกข้อ",
              },
              {
                value: `${totalArenas} สนาม`,
                label: "ครอบคลุมสอบเข้า–บรรจุ–ก.ล.ต.",
                sub: "1 บัญชีใช้ได้ครบทั้งจักรวาล",
              },
              {
                value: "6 โหมดหลัก",
                label: "OMR • ตีบอส • ดวล • ชีตสรุป",
                sub: "ครบเครื่องที่สุดในเว็บเดียว",
              },
              {
                value: "3 วินาที",
                label: "ตรวจสลิปอัตโนมัติ 5 ชั้น",
                sub: "ทดลองฟรี 15 ข้อ/วัน ไม่ผูกบัตร",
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
          ZONE 1.5: MINI-ARENA 3 ข้อ + เรดาร์จุดอ่อน + การ์ดแชร์สตอรี (Phase 3.1)
          (localStorage-only • zero impact on 11 standalone arenas)
      ================================================================= */}
      <MiniArenaRadarLab />

      {/* =================================================================
          ZONE 2: FLAGSHIP INTERACTIVE 6-MODE FEATURE STAGE
          (OMR 2B, Real ShortNotes, 1v1 AI Duel, 6-Digit Friend Room,
           Boss Raid, 4D Explanation + Weakness Radar + Cat Tutor AI)
      ================================================================= */}
      <ArenaFeatureShowcase
        activeTab={activeShowcaseTab}
        onTabChange={setActiveShowcaseTab}
        onScrollToArenas={() => scrollToSection("arena-finder")}
      />

      {/* =================================================================
          ZONE 2.5: LIVE EXAM COUNTDOWN BOARD (ALL 11 ARENAS 2570)
      ================================================================= */}
      <ExamCountdownBoard />

      {/* =================================================================
          ZONE 2.6: 6 LAW & CRITERIA CHANGES RADAR (2567–2570)
      ================================================================= */}
      <ExamLawChanges2570Section />

      {/* =================================================================
          ZONE 3: INTERACTIVE ARENA FINDER & 11-ARENA SHOWCASE GRID
      ================================================================= */}
      <section id="arena-finder" className="py-14 sm:py-20 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="max-w-3xl space-y-3 mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#2563EB]">
              <Layers className="w-3.5 h-3.5" />
              เลือกสนามสอบที่ใช่สำหรับคุณ
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              ศูนย์รวม {totalArenas} สนามซ้อมสอบออนไลน์ AiAon Tech
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              เลือกหมวดหมู่ที่กำลังเตรียมสอบด้านล่าง ทุกสนามเปิดให้ทดลองซ้อมฟรี 15 ข้อ/วัน พร้อมใบฝน OMR 2B, โหมดตีบอส, ดวล 1v1 และเฉลย 4 มิติทันที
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
                      : "bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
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

          {/* 11-Arena Showcase Grid (2 Columns Desktop, 1 Column Mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredArenas.map((arena) => {
              const arenaShortNote = getShortNoteConfig(arena.id);
              return (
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

                      {/* Full Title + Mobile Question Breakdown + Live Exam Countdown */}
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {arena.fullTitle}
                        </p>
                        <p
                          className="text-xs font-semibold sm:hidden tabular-nums"
                          style={{ color: arena.accentHex }}
                        >
                          คลังข้อสอบ {arena.questionCount.toLocaleString("th-TH")}{" "}
                          ข้อ ({arena.questionBreakdown})
                        </p>
                        {(() => {
                          const sched = ARENA_EXAM_SCHEDULES[arena.id];
                          if (!sched) return null;
                          const cd = mounted
                            ? computeBangkokCountdown(
                                sched.targetDate,
                                sched.targetTime
                              )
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

                      {/* Signature Capabilities Strip */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-bold text-[#1E293B]">
                          ✏️ OMR 2B
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-bold text-[#1E293B]">
                          👹 ตีบอส
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-bold text-[#1E293B]">
                          ⚔️ ดวล AI &amp; เพื่อน
                        </span>
                        {arenaShortNote && (() => {
                          const arenaVolumes = getRelatedShortNoteVolumes(arena.id);
                          return (
                            <button
                              type="button"
                              onClick={() => setPreviewArena(arena)}
                              className="px-2.5 py-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] text-[11px] font-bold text-[#9A3412] transition-colors cursor-pointer"
                            >
                              {arenaVolumes.length > 1
                                ? `📒 ชีตสรุปครบชุด ${arenaVolumes.length} เล่ม (Vol.1–${arenaVolumes.length})`
                                : `📒 มีชีตสรุปลายมือ ${arenaShortNote.pagesCount} หน้า`}
                            </button>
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

                      {/* Optional Real ShortNote Mini Strip on Cards that have ShortNotes */}
                      {arenaShortNote && (() => {
                        const arenaVolumes = getRelatedShortNoteVolumes(arena.id);
                        return (
                          <div className="space-y-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewArena(arena)}
                              className="w-full rounded-2xl bg-[#FFF7ED]/70 hover:bg-[#FFF7ED] border border-[#FED7AA] p-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer"
                            >
                              <img
                                src={arenaShortNote.previewImages[0]}
                                alt={`ตัวอย่างชีตสรุปลายมือ ${arena.name}`}
                                loading="lazy"
                                className="w-10 h-14 rounded-lg object-cover object-top border border-[#FDBA74] bg-white shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#9A3412] truncate">
                                  📒 {arenaShortNote.shortTitle}
                                </div>
                                <div className="text-[11px] text-[#475569]">
                                  GoodNotes Ready • ปกติ{" "}
                                  {arenaShortNote.standardPriceThb}฿ / PRO เหลือ{" "}
                                  <strong className="text-[#C2410C]">
                                    {arenaShortNote.proPriceThb}฿
                                  </strong>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-[#9A3412] whitespace-nowrap shrink-0">
                                ดูตัวอย่าง →
                              </span>
                            </button>
                            {arenaVolumes.length > 1 && (
                              <div className="flex flex-wrap gap-1.5">
                                {arenaVolumes.map((vol) => (
                                  <Link
                                    key={vol.slug}
                                    href={`/arenas/${vol.slug}/shortnote`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white hover:bg-[#FFF7ED] border border-[#FED7AA] text-[11px] font-bold text-[#9A3412] transition-colors"
                                  >
                                    <span>{vol.volLabel}</span>
                                    <span className="text-[#64748B] font-medium">
                                      • {vol.shortLabel}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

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
                          <span>
                            {arenaShortNote
                              ? "ดูตัวอย่าง & ชีตสรุป"
                              : "ดูรายละเอียด & แพ็ก PRO"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 4: COMPARISON TABLE
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC] border-t border-[#E2E8F0]">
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
                    "ไม่มีโหมดตีบอสจุดหลอก ดวล 1v1 หรือห้องเพื่อน 6 หลัก",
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
                    "กระดาษ OMR 2B จับเวลาจริง + ตรวจเกณฑ์ผ่านทุกสนาม",
                    "โหมดตีบอสจุดหลอก + ดวล 1v1 AI & ห้องดวลสดเพื่อน 6 หลัก",
                    "ชีตสรุปลายมือสมุดสันห่วง GoodNotes (สมาชิก PRO เหลือ 39฿)",
                    `เฉลย 4 มิติชี้จุดหลอก + แก๊ง ${totalArenas} แมวติวเตอร์ AI 24 ชม.`,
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
          ZONE 5: SHOWCASE แก๊ง 11 แมวติวเตอร์ AI บ้านครูอ้น
      ================================================================= */}
      <section className="py-14 sm:py-20 bg-[#FAF8F5] border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-xs font-bold text-[#78350F]">
              🐾 WARM AUTHENTICITY • MADE BY TEACHER AON
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt">
              รู้จัก &ldquo;แก๊ง {totalArenas} แมวติวเตอร์ AI บ้านครูอ้น&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              สร้างจากแมวจริงบ้านครูอ้น เพื่อให้การอ่านหนังสือสอบไม่เหงาและไม่เครียดอีกต่อไป — แต่ละตัวมีคาแรกเตอร์และเชี่ยวชาญสนามสอบของตัวเองโดยเฉพาะ
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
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
                desc: `เลือกสนามที่คุณกำลังเตรียมตัวจาก ${totalArenas} สนามด้านบน กดเข้าเว็บได้ทันทีไม่ต้องลงแอปเพิ่ม`,
                accent: "#2563EB",
              },
              {
                step: "02",
                title: "ลองซ้อมฟรีทันที 15 ข้อ/วัน",
                desc: "ทดลองฝนกระดาษ OMR 2B, ตีบอสจุดหลอก, ดวล 1v1 AI / เพื่อน และอ่านเฉลย 4 มิติให้มั่นใจก่อนตัดสินใจ",
                accent: "#D97706",
              },
              {
                step: "03",
                title: "อยากซ้อมไม่อั้นค่อยอัปเกรด PRO",
                desc: "สแกน PromptPay → แนบสลิป → ระบบตรวจ 5 ชั้นปลดล็อกให้ใน 3 วินาที พร้อมส่วนลดชีตสรุปลายมือเหลือ 39฿!",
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
          ZONE 7: FAQ คำถามยอดฮิต (INTERACTIVE ACCORDION)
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
                ทดลองซ้อมฟรีครบทั้ง {totalArenas} สนาม ไม่ต้องผูกบัตรเครดิต มีข้อสงสัยหรืออยากให้ครูอ้นแนะนำสนามที่เหมาะกับคุณ ทักมาคุยกันได้ตลอดครับ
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
              <span className="hidden sm:inline" aria-hidden="true">
                •
              </span>
              <span>พร้อมเพย์ / SCB ชื่อบัญชีจริง (นายจิรวัฒน์ เดชเส้ง)</span>
              <span className="hidden sm:inline" aria-hidden="true">
                •
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/transparency"
                  className="font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF]"
                >
                  ความโปร่งใส &amp; ที่มาข้อสอบ
                </Link>
                <span aria-hidden="true">•</span>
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
        key={previewArena?.id ?? "closed"}
        arena={previewArena}
        onClose={() => setPreviewArena(null)}
      />
    </div>
  );
}
