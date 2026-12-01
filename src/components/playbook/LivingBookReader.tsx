"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Printer,
  Sparkles,
  BookOpen,
  Layers,
  ArrowRight,
  Unlock,
  Star,
  BookmarkCheck,
  X,
} from "lucide-react";
import { RiLineLine } from "react-icons/ri";
import {
  PLAYBOOK_META,
  PLAYBOOK_CHAPTERS,
  PLAYBOOK_PROMPTS,
  type PlaybookPrompt,
} from "@/data/playbook/ai-teacher-playbook-data";
import {
  ReaderHeader,
  type ReaderFontScale,
  type ReaderThemeMode,
} from "./ReaderHeader";
import { TocDrawer } from "./TocDrawer";
import { PromptCard } from "./PromptCard";
import {
  PrologueVisualSection,
  ChapterIntroSection,
  ChapterFooterBonusSection,
} from "./EditorialVisualBlocks";
import { InlineLineUnlockBanner, LineUnlockModal } from "./LineUnlockGate";
import {
  TeacherContextBar,
  EMPTY_TEACHER_CONTEXT,
  type TeacherProfileContext,
} from "./TeacherContextBar";
import { DeskCheatSheetSection } from "./DeskCheatSheetSection";
import { getLineOrderUrl } from "@/lib/line";

const STORAGE_UNLOCK_KEY = "aiaon_playbook_100_unlocked_v2";
const STORAGE_THEME_KEY = "aiaon_playbook_reader_theme";
const STORAGE_SCALE_KEY = "aiaon_playbook_reader_scale";
const STORAGE_CTX_KEY = "aiaon_playbook_teacher_ctx_v1";
const STORAGE_BOOKMARKS_KEY = "aiaon_playbook_bookmarks_v1";
const STORAGE_LAST_READ_KEY = "aiaon_playbook_last_prompt_v1";

type QuickFilterTab = "all" | "bookmarks" | "ch1" | "ch2" | "ch3" | "ch4" | "ch5";

interface LastReadRecord {
  code: string;
  title: string;
}

export function LivingBookReader() {
  const searchParams = useSearchParams();

  const [themeMode, setThemeMode] = useState<ReaderThemeMode>("light");
  const [fontScale, setFontScale] = useState<ReaderFontScale>("md");
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [quickFilter, setQuickFilter] = useState<QuickFilterTab>("all");
  const [teacherContext, setTeacherContext] =
    useState<TeacherProfileContext>(EMPTY_TEACHER_CONTEXT);
  const [bookmarkedCodes, setBookmarkedCodes] = useState<string[]>([]);
  const [lastRead, setLastRead] = useState<LastReadRecord | null>(null);
  const [showResumeBanner, setShowResumeBanner] = useState<boolean>(false);

  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [activeSectionId, setActiveSectionId] = useState<string>("chapter-prologue");
  const [showUnlockModal, setShowUnlockModal] = useState<boolean>(false);
  const [showMobileToc, setShowMobileToc] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Hydrate saved reader preferences, bookmarks, resume state & Magic Link ?unlock=AIAON100
  useEffect(() => {
    let cancelled = false;
    let anchorTimer: ReturnType<typeof setTimeout> | null = null;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) as ReaderThemeMode | null;
        if (savedTheme === "light" || savedTheme === "dark") {
          setThemeMode(savedTheme);
        }
        const savedScale = localStorage.getItem(STORAGE_SCALE_KEY) as ReaderFontScale | null;
        if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
          setFontScale(savedScale);
        }
        const savedUnlock = localStorage.getItem(STORAGE_UNLOCK_KEY);
        if (savedUnlock === "true") {
          setIsUnlocked(true);
        }
        const savedCtx = localStorage.getItem(STORAGE_CTX_KEY);
        if (savedCtx) {
          setTeacherContext(JSON.parse(savedCtx) as TeacherProfileContext);
        }
        const savedBm = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
        if (savedBm) {
          setBookmarkedCodes(JSON.parse(savedBm) as string[]);
        }
        const savedLast = localStorage.getItem(STORAGE_LAST_READ_KEY);
        if (savedLast) {
          const parsed = JSON.parse(savedLast) as LastReadRecord;
          if (parsed?.code && parsed.code !== "001") {
            setLastRead(parsed);
            setShowResumeBanner(true);
          }
        }
      } catch {
        // ignore storage errors in private mode
      }

      const urlCode = (
        searchParams.get("unlock") ||
        searchParams.get("code") ||
        ""
      )
        .trim()
        .toUpperCase();

      if (urlCode && PLAYBOOK_META.unlockCodes.includes(urlCode)) {
        setIsUnlocked(true);
        try {
          localStorage.setItem(STORAGE_UNLOCK_KEY, "true");
        } catch {
          // ignore
        }
        triggerToast("🎉 ปลดล็อกคู่มือครบทั้ง 100 คำสั่ง + ปุ่มเซฟ PDF A4 สำเร็จแล้ว!");
      }

      // Handle shared #prompt-XXX anchor jump smoothly
      if (typeof window !== "undefined" && window.location.hash.startsWith("#prompt-")) {
        const targetId = window.location.hash.slice(1);
        anchorTimer = setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 350);
      }
    });
    return () => {
      cancelled = true;
      if (anchorTimer) clearTimeout(anchorTimer);
    };
  }, [searchParams]);

  // Reading Progress & Active Section Scroll Spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setProgressPercent(Math.min(100, Math.max(0, pct)));

      const trackedIds = [
        "chapter-prologue",
        ...PLAYBOOK_CHAPTERS.map((c) => `chapter-${c.id}`),
        "chapter-cheatsheet",
      ];
      let current = "chapter-prologue";
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            current = id;
          }
        }
      }
      setActiveSectionId(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleToggleTheme = () => {
    const next: ReaderThemeMode = themeMode === "light" ? "dark" : "light";
    setThemeMode(next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleChangeFontScale = (scale: ReaderFontScale) => {
    setFontScale(scale);
    try {
      localStorage.setItem(STORAGE_SCALE_KEY, scale);
    } catch {
      // ignore
    }
  };

  const handleUpdateTeacherContext = (next: TeacherProfileContext) => {
    setTeacherContext(next);
    try {
      localStorage.setItem(STORAGE_CTX_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleToggleBookmark = (code: string) => {
    setBookmarkedCodes((prev) => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code];
      try {
        localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      triggerToast(
        exists
          ? `นำ Prompt #${code} ออกจากรายการโปรดแล้ว`
          : `⭐ บันทึก Prompt #${code} ไว้ในคำสั่งโปรดแล้ว!`
      );
      return next;
    });
  };

  const handleMarkLastRead = (prompt: PlaybookPrompt) => {
    const rec: LastReadRecord = { code: prompt.code, title: prompt.title };
    setLastRead(rec);
    try {
      localStorage.setItem(STORAGE_LAST_READ_KEY, JSON.stringify(rec));
    } catch {
      // ignore
    }
  };

  const handleUnlockSuccess = () => {
    setIsUnlocked(true);
    try {
      localStorage.setItem(STORAGE_UNLOCK_KEY, "true");
    } catch {
      // ignore
    }
    triggerToast("🎉 ปลดล็อกสำเร็จ! เปิดอ่านครบ 100 คำสั่งและสั่งพิมพ์ PDF A4 ได้เลยครับ");
  };

  const handleTriggerPrint = () => {
    if (!isUnlocked) {
      setShowUnlockModal(true);
      return;
    }
    if (searchQuery || quickFilter !== "all") {
      setSearchQuery("");
      setQuickFilter("all");
      setTimeout(() => window.print(), 180);
    } else {
      window.print();
    }
  };

  const handleJumpTo = (elementId: string) => {
    if (quickFilter !== "all" || searchQuery) {
      setQuickFilter("all");
      setSearchQuery("");
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
      return;
    }
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleJumpToPromptCode = (code: string) => {
    handleJumpTo(`prompt-${code}`);
  };

  // Real-time search + Quick Filter Pills
  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLAYBOOK_PROMPTS.filter((p) => {
      if (quickFilter === "bookmarks" && !bookmarkedCodes.includes(p.code)) {
        return false;
      }
      if (
        quickFilter !== "all" &&
        quickFilter !== "bookmarks" &&
        p.chapterId !== quickFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.code.includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.goal.toLowerCase().includes(q) ||
        p.subGroupLabel.toLowerCase().includes(q) ||
        p.promptText.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, quickFilter, bookmarkedCodes]);

  const isFilteredView = searchQuery.trim().length > 0 || quickFilter !== "all";

  return (
    <div
      data-playbook-reader={themeMode}
      data-pb-scale={fontScale}
      className="min-h-screen w-full transition-colors duration-300 pb-24"
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="pb-no-print fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-2xl bg-[#0F172A] text-white border border-emerald-500/40 px-4 py-3 shadow-xl flex items-center gap-2.5 font-prompt text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* LINE Unlock Modal */}
      <LineUnlockModal
        isOpen={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        onUnlockSuccess={handleUnlockSuccess}
      />

      {/* Sticky Reader Toolbar */}
      <ReaderHeader
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        fontScale={fontScale}
        onChangeFontScale={handleChangeFontScale}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        progressPercent={progressPercent}
        isUnlocked={isUnlocked}
        onOpenUnlockModal={() => setShowUnlockModal(true)}
        onTriggerPrint={handleTriggerPrint}
        totalMatchedPrompts={filteredPrompts.length}
      />

      {/* Print-Only Cover Header (Shown cleanly on Page 1 of A4 PDF export) */}
      <div className="hidden pb-print-only mb-8 pb-6 border-b-2 border-slate-900">
        <div className="flex items-center justify-between gap-4 mb-4">
          <img
            src="/brand/svg/aiaon-tech_lockup_tagline_fullcolor-on-light.svg"
            alt="AiAon Tech — Intelligent Technology. More Human Life."
            className="h-10 w-auto object-contain"
          />
          <span className="font-mono text-[10pt] font-bold text-[#0E7490]">
            OFFICIAL A4 PRINT EDITION • WWW.AIAON.TECH/PLAYBOOK
          </span>
        </div>
        <h1 className="font-prompt text-3xl font-extrabold text-[#0F172A] mb-2">
          {PLAYBOOK_META.title}: {PLAYBOOK_META.subtitle}
        </h1>
        <p className="font-prompt text-sm text-[#475569]">
          ผู้เขียน: {PLAYBOOK_META.author} — {PLAYBOOK_META.authorRole} | LINE OA: {PLAYBOOK_META.lineOaId}
        </p>
      </div>

      {/* Main Reader Container */}
      <div className="pb-reader-container max-w-[1280px] mx-auto px-3 sm:px-6 pt-6 sm:pt-8">
        {/* Kindle-Style Auto-Resume Reading Banner */}
        {showResumeBanner && lastRead && !isFilteredView && (
          <div
            className="pb-no-print rounded-2xl border px-4 py-2.5 mb-5 flex flex-wrap items-center justify-between gap-2 font-prompt text-xs"
            style={{
              backgroundColor: "var(--pb-teal-soft)",
              borderColor: "var(--pb-teal-border)",
              color: "var(--pb-heading)",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <BookmarkCheck
                className="w-4 h-4 shrink-0"
                style={{ color: "var(--pb-teal)" }}
              />
              <span className="truncate">
                อ่านค้างไว้ล่าสุดที่{" "}
                <strong>
                  Prompt #{lastRead.code}: {lastRead.title}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleJumpToPromptCode(lastRead.code);
                  setShowResumeBanner(false);
                }}
                className="px-3 py-1 rounded-lg bg-[#0E7490] text-white font-bold cursor-pointer hover:bg-[#0F766E]"
              >
                ข้ามไปอ่านต่อ ➔
              </button>
              <button
                type="button"
                onClick={() => setShowResumeBanner(false)}
                className="p-1 rounded-lg hover:opacity-75 cursor-pointer"
                aria-label="ปิดแถบแจ้งเตือนอ่านต่อ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Book Cover Hero Banner (Screen View) */}
        {!searchQuery.trim() && (
          <section
            className="pb-no-print rounded-3xl border p-5 sm:p-8 mb-6 relative overflow-hidden"
            style={{
              backgroundColor: "var(--pb-card)",
              borderColor: "var(--pb-border)",
              boxShadow: "var(--pb-shadow)",
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              {/* Left: 3D Studio Cover Mockup */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <img
                  src={PLAYBOOK_META.coverImage}
                  alt="THE AI TEACHER PLAYBOOK 3D Hardcover & E-Reader Mockup"
                  className="w-full max-w-[360px] h-auto object-contain drop-shadow-xl"
                />
              </div>

              {/* Right: Editorial Book Metadata & Quick Actions */}
              <div className="lg:col-span-7 space-y-4">
                {/* Official Brand Kit V2.0 Publisher Imprint with Tagline */}
                <div
                  className="pb-3 border-b flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: "var(--pb-border)" }}
                >
                  <img
                    src={
                      themeMode === "dark"
                        ? "/brand/svg/aiaon-tech_lockup_tagline_fullcolor-on-dark.svg"
                        : "/brand/svg/aiaon-tech_lockup_tagline_fullcolor-on-light.svg"
                    }
                    alt="AiAon Tech — Intelligent Technology. More Human Life."
                    className="h-9 sm:h-11 w-auto object-contain"
                  />
                  <span
                    className="pb-mono-font text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                    style={{
                      backgroundColor: "var(--pb-subtle)",
                      borderColor: "var(--pb-border)",
                      color: "var(--pb-muted)",
                    }}
                  >
                    PRESS EDITION V2.0
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-prompt font-extrabold border"
                    style={{
                      backgroundColor: "var(--pb-teal-soft)",
                      borderColor: "var(--pb-teal-border)",
                      color: "var(--pb-teal)",
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>FLAGSHIP LIVING E-BOOK • แจกฟรีครูไทย 0 บาท</span>
                  </span>
                  <span
                    className="pb-mono-font text-xs font-bold px-2.5 py-1 rounded-lg border"
                    style={{
                      backgroundColor: "var(--pb-subtle)",
                      borderColor: "var(--pb-border)",
                      color: "var(--pb-muted)",
                    }}
                  >
                    5 บท • 100 Prompts • ~65 หน้า A4
                  </span>
                </div>

                <h1
                  className="font-prompt text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight"
                  style={{ color: "var(--pb-heading)" }}
                >
                  {PLAYBOOK_META.title}:{" "}
                  <span style={{ color: "var(--pb-teal)" }}>
                    {PLAYBOOK_META.subtitle}
                  </span>
                </h1>

                <p className="pb-prose-text m-0" style={{ color: "var(--pb-body)" }}>
                  คู่มือภาคปฏิบัติแบบ Step-by-Step สไตล์ <strong>“Creative Laziness”</strong> ก๊อปปี้คำสั่งไปวางใน ChatGPT หรือ Gemini ได้งานตรงตัวชี้วัด สพฐ. และเกณฑ์ ว.PA ก.ค.ศ. ทันที ครอบคลุม <strong>แผน Active Learning • ข้อสอบ Bloom • ประเด็นท้าทาย ว.PA • วิจัย 5 บท &amp; PLC • โค้ดธุรการโรงเรียน 0 บาท</strong>
                </p>

                {/* Author Strip */}
                <div
                  className="flex items-center gap-3 pt-1 text-xs font-prompt"
                  style={{ color: "var(--pb-muted)" }}
                >
                  <BookOpen className="w-4 h-4 shrink-0" style={{ color: "var(--pb-amber)" }} />
                  <span>
                    เรียบเรียงจากห้องเรียนจริงโดย <strong style={{ color: "var(--pb-heading)" }}>{PLAYBOOK_META.author}</strong> ({PLAYBOOK_META.readingTime})
                  </span>
                </div>

                {/* Primary Hero CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleJumpTo("chapter-ch1")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0E7490] hover:bg-[#0F766E] text-white font-prompt text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-xs"
                  >
                    <Layers className="w-4 h-4" />
                    <span>เริ่มอ่านบทที่ 1 ฟรีทันที (#001–#005)</span>
                  </button>

                  {!isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => setShowUnlockModal(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-xs"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>ปลดล็อกครบ 100 ข้อ + เซฟ PDF (ฟรี)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleTriggerPrint}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-prompt text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-xs"
                    >
                      <Printer className="w-4 h-4 text-[#F59E0B]" />
                      <span>พิมพ์ / เซฟเป็น PDF ขนาด A4</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Feature #1: Live Teacher Context Auto-Injector Bar */}
        <TeacherContextBar
          context={teacherContext}
          onChange={handleUpdateTeacherContext}
          onToast={triggerToast}
        />

        {/* Feature #3: Quick Filter & Saved Favorites Pills */}
        <div
          className="pb-no-print rounded-2xl border p-2.5 mb-6 flex items-center gap-1.5 overflow-x-auto"
          style={{
            backgroundColor: "var(--pb-card)",
            borderColor: "var(--pb-border)",
          }}
        >
          {(
            [
              { id: "all", label: "📚 ทั้งหมด (100)" },
              {
                id: "bookmarks",
                label: `⭐ คำสั่งโปรดของฉัน (${bookmarkedCodes.length})`,
              },
              { id: "ch1", label: "⚙️ บทที่ 1 ตั้งค่า AI (5)" },
              { id: "ch2", label: "✏️ บทที่ 2 แผนสอน & ข้อสอบ (30)" },
              { id: "ch3", label: "🏅 บทที่ 3 ว.PA & คลิปสอน (25)" },
              { id: "ch4", label: "🔬 บทที่ 4 วิจัย & PLC (20)" },
              { id: "ch5", label: "🏛️ บทที่ 5 ธุรการ & โค้ด 0฿ (20)" },
            ] as { id: QuickFilterTab; label: string }[]
          ).map((pill) => {
            const active = quickFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setQuickFilter(pill.id)}
                className={`px-3.5 py-1.5 rounded-xl font-prompt text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
                  active
                    ? "bg-[#0E7490] text-white border-[#0E7490]"
                    : "hover:opacity-85"
                }`}
                style={
                  !active
                    ? {
                        backgroundColor: "var(--pb-subtle)",
                        borderColor: "var(--pb-border)",
                        color: "var(--pb-heading)",
                      }
                    : undefined
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Two-Column Reading Layout: Sticky TOC + Warm Editorial Paper Sheet */}
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          <TocDrawer
            themeMode={themeMode}
            activeSectionId={activeSectionId}
            isUnlocked={isUnlocked}
            isOpenMobile={showMobileToc}
            onOpenMobile={() => setShowMobileToc(true)}
            onCloseMobile={() => setShowMobileToc(false)}
            onJumpTo={handleJumpTo}
            progressPercent={progressPercent}
          />

          {/* Warm Paper Reading Sheet */}
          <main
            className="pb-reading-sheet flex-1 min-w-0 w-full rounded-3xl border p-4 sm:p-8 md:p-10 space-y-12"
            style={{
              backgroundColor: "var(--pb-page)",
              borderColor: "var(--pb-border)",
              boxShadow: "var(--pb-shadow)",
            }}
          >
            {isFilteredView ? (
              /* Search / Bookmarks / Single-Chapter Filtered Mode */
              <div className="space-y-4">
                <div
                  className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
                  style={{ borderColor: "var(--pb-border)" }}
                >
                  <h2
                    className="font-prompt text-lg sm:text-xl font-extrabold flex items-center gap-2"
                    style={{ color: "var(--pb-heading)" }}
                  >
                    {quickFilter === "bookmarks" && (
                      <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                    )}
                    <span>
                      {quickFilter === "bookmarks"
                        ? `คลังคำสั่งโปรดของฉัน (${filteredPrompts.length} รายการ)`
                        : searchQuery.trim()
                          ? `ผลการค้นหาสำหรับ “${searchQuery}” (${filteredPrompts.length} รายการ)`
                          : `กรองเฉพาะหมวดที่เลือก (${filteredPrompts.length} รายการ)`}
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setQuickFilter("all");
                    }}
                    className="text-xs font-prompt font-bold underline cursor-pointer"
                    style={{ color: "var(--pb-teal)" }}
                  >
                    กลับสู่โหมดอ่านเรียงทั้งเล่มตามสารบัญ
                  </button>
                </div>

                {filteredPrompts.length === 0 ? (
                  <div className="py-12 text-center space-y-2 font-prompt">
                    <p className="text-base font-bold" style={{ color: "var(--pb-heading)" }}>
                      {quickFilter === "bookmarks"
                        ? "ยังไม่มีคำสั่งที่บันทึกไว้ในรายการโปรดครับ"
                        : `ไม่พบคำสั่งที่ตรงกับ “${searchQuery}”`}
                    </p>
                    <p className="text-xs" style={{ color: "var(--pb-muted)" }}>
                      {quickFilter === "bookmarks"
                        ? "กดปุ่ม ⭐ 'เก็บไว้ใช้' ที่มุมขวาบนของการ์ดคำสั่งใดก็ได้ เพื่อรวมคำสั่งที่ใช้ประจำไว้เปิดดูด่วนที่นี่ครับ"
                        : "ลองค้นหาด้วยคำสำคัญ เช่น 5E, รูบริก, ข้อสอบ, ประเด็นท้าทาย, คลิป 60 นาที, วิจัย, PLC, บันทึกข้อความ"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPrompts.map((p) => (
                      <PromptCard
                        key={p.id}
                        prompt={p}
                        teacherContext={teacherContext}
                        isBookmarked={bookmarkedCodes.includes(p.code)}
                        onToggleBookmark={handleToggleBookmark}
                        onMarkLastRead={handleMarkLastRead}
                        isUnlocked={isUnlocked}
                        onRequestUnlock={() => setShowUnlockModal(true)}
                        onCopiedToast={triggerToast}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Full Living Book Editorial Flow */
              <>
                <PrologueVisualSection />

                {PLAYBOOK_CHAPTERS.map((chapter) => {
                  const chapterPrompts = PLAYBOOK_PROMPTS.filter(
                    (p) => p.chapterId === chapter.id
                  );

                  return (
                    <section
                      key={chapter.id}
                      id={`chapter-${chapter.id}`}
                      className="pb-chapter-break pt-2 scroll-mt-28"
                    >
                      <ChapterIntroSection chapter={chapter} />

                      {/* Sub-groups & Prompt Cards */}
                      <div className="space-y-8">
                        {chapter.subGroups.map((sg) => {
                          const sgPrompts = chapterPrompts.filter(
                            (p) => p.subGroupId === sg.id
                          );
                          return (
                            <div
                              key={sg.id}
                              id={`subgroup-${sg.id}`}
                              className="space-y-4 scroll-mt-32"
                            >
                              <div
                                className="flex items-center justify-between gap-2 pb-2 border-b"
                                style={{ borderColor: "var(--pb-border)" }}
                              >
                                <h3
                                  className="font-prompt text-base sm:text-lg font-extrabold"
                                  style={{ color: "var(--pb-heading)" }}
                                >
                                  📌 หมวดย่อย {sg.label}
                                </h3>
                                <span
                                  className="pb-mono-font text-xs font-bold"
                                  style={{ color: "var(--pb-teal)" }}
                                >
                                  Prompts #{sg.rangeLabel}
                                </span>
                              </div>

                              <div className="space-y-4">
                                {sgPrompts.map((prompt) => (
                                  <PromptCard
                                    key={prompt.id}
                                    prompt={prompt}
                                    teacherContext={teacherContext}
                                    isBookmarked={bookmarkedCodes.includes(prompt.code)}
                                    onToggleBookmark={handleToggleBookmark}
                                    onMarkLastRead={handleMarkLastRead}
                                    isUnlocked={isUnlocked}
                                    onRequestUnlock={() => setShowUnlockModal(true)}
                                    onCopiedToast={triggerToast}
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Chapter Bonus + Checkpoint */}
                      <ChapterFooterBonusSection
                        chapter={chapter}
                        isUnlocked={isUnlocked}
                        onRequestUnlock={() => setShowUnlockModal(true)}
                        onCopiedToast={triggerToast}
                      />

                      {/* Soft-Gate Banner right after Chapter 1 if still locked */}
                      {chapter.number === 1 && !isUnlocked && (
                        <InlineLineUnlockBanner
                          onOpenModal={() => setShowUnlockModal(true)}
                        />
                      )}
                    </section>
                  );
                })}

                {/* Feature #5: Printable Page 65 Desk Cheat Sheet + QR Code */}
                <DeskCheatSheetSection
                  themeMode={themeMode}
                  onTriggerPrint={handleTriggerPrint}
                  onJumpToPrompt={handleJumpToPromptCode}
                />

                {/* Grand Finale Ecosystem Bridge (Digital Vault + 4-Pillar Brand Kit V2.0 Colophon) */}
                <section
                  className="pb-no-print rounded-3xl border-2 p-6 sm:p-8 text-left space-y-6"
                  style={{
                    backgroundColor: "var(--pb-card)",
                    borderColor: "var(--pb-teal-border)",
                  }}
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-2xl">
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-prompt font-extrabold"
                        style={{
                          backgroundColor: "var(--pb-amber-soft)",
                          color: "var(--pb-amber)",
                        }}
                      >
                        🚀 NEXT STEP FOR SMART SCHOOLS
                      </span>
                      <h3
                        className="font-prompt text-xl sm:text-2xl font-extrabold"
                        style={{ color: "var(--pb-heading)" }}
                      >
                        อยากได้ “ระบบโรงเรียนอัตโนมัติพร้อมใช้” โดยไม่ต้องนั่งประกอบโค้ดเองใช่ไหมครับ?
                      </h3>
                      <p className="pb-prose-text text-sm sm:text-base m-0" style={{ color: "var(--pb-muted)" }}>
                        ต่อยอดจาก 100 คำสั่งในเล่มนี้ สู่คลัง <strong>20+ ระบบ Google Apps Script &amp; Web App สำเร็จรูป</strong> (ระบบแจ้งซ่อม QR Telegram, เช็กชื่อ/เผชิญเหตุ, พอร์ต ว.PA, ยานพาหนะ, คลังข้อสอบ KruRank AI) จ่ายครั้งเดียวจบ ไม่มีรายเดือน!
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
                      <Link
                        href="/digital-vault"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-prompt text-xs sm:text-sm font-extrabold transition"
                      >
                        <span>สำรวจคลัง 20+ ระบบสำเร็จรูป</span>
                        <ArrowRight className="w-4 h-4 text-[#F59E0B]" />
                      </Link>
                      <a
                        href={getLineOrderUrl(
                          "สวัสดีครับครูอ้น อ่านจบคู่มือ 100 Prompts แล้ว สนใจปรึกษาระบบโรงเรียนอัตโนมัติพร้อมใช้ครับ 🙏"
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-xs sm:text-sm font-extrabold transition"
                      >
                        <RiLineLine className="w-4 h-4" />
                        <span>ปรึกษาครูอ้นทาง LINE {PLAYBOOK_META.lineOaId}</span>
                      </a>
                    </div>
                  </div>

                  {/* Official 4-Sub-Brand Ecosystem Colophon (Brand Kit V2.0 SVGs) */}
                  <div
                    className="pt-6 border-t space-y-3"
                    style={{ borderColor: "var(--pb-border)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="font-prompt text-xs font-extrabold uppercase tracking-wider"
                        style={{ color: "var(--pb-muted)" }}
                      >
                        🏛️ สำรวจทั้ง 4 อาณาจักรในเครือ AiAon Ecosystem
                      </span>
                      <span
                        className="pb-mono-font text-[11px]"
                        style={{ color: "var(--pb-muted)" }}
                      >
                        Intelligent Technology. More Human Life.
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        {
                          href: "/digital-vault",
                          lightLogo: "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg",
                          darkLogo: "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-dark.svg",
                          alt: "AiAon Tech",
                          desc: "20+ ระบบโรงเรียนอัตโนมัติ 0฿ & KruRank AI",
                        },
                        {
                          href: "/edu",
                          lightLogo: "/brand/svg/aiaon-edu_lockup_horizontal_fullcolor-on-light.svg",
                          darkLogo: "/brand/svg/aiaon-edu_lockup_horizontal_fullcolor-on-dark.svg",
                          alt: "AiAon Edu-Verse",
                          desc: "นิทาน & สื่อเด็กเล็ก Hybrid QR 15 เล่ม (ฟรี 75 หน้า)",
                        },
                        {
                          href: "/music-store",
                          lightLogo: "/brand/svg/aiaon-audio_lockup_horizontal_fullcolor-on-light.svg",
                          darkLogo: "/brand/svg/aiaon-audio_lockup_horizontal_fullcolor-on-dark.svg",
                          alt: "AiAon Audio",
                          desc: "คลังเพลงบรรเลง BGM ปลอดลิขสิทธิ์ใส่คลิปสอน/ว.PA",
                        },
                        {
                          href: "/line-stickers",
                          lightLogo: "/brand/svg/aiaon-studio_lockup_horizontal_fullcolor-on-light.svg",
                          darkLogo: "/brand/svg/aiaon-studio_lockup_horizontal_fullcolor-on-dark.svg",
                          alt: "AiAon Studio",
                          desc: "สติกเกอร์ ธีม & อิโมจิ LINE 3D คาแรกเตอร์ครูไทย",
                        },
                      ].map((brand) => (
                        <Link
                          key={brand.alt}
                          href={brand.href}
                          className="group rounded-2xl border p-4 flex flex-col justify-between gap-2.5 transition hover:-translate-y-0.5"
                          style={{
                            backgroundColor: "var(--pb-subtle)",
                            borderColor: "var(--pb-border)",
                          }}
                        >
                          <img
                            src={themeMode === "dark" ? brand.darkLogo : brand.lightLogo}
                            alt={brand.alt}
                            className="h-6 sm:h-7 w-auto object-contain object-left"
                          />
                          <p
                            className="font-prompt text-xs leading-relaxed m-0 group-hover:underline"
                            style={{ color: "var(--pb-body)" }}
                          >
                            {brand.desc}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Print-Only End Colophon Stamp */}
                <div className="hidden pb-print-only pt-6 mt-8 border-t border-slate-300 text-center">
                  <img
                    src="/brand/svg/aiaon-tech_lockup_tagline_mono-dark.svg"
                    alt="AiAon Tech Imprint"
                    className="h-8 w-auto mx-auto mb-2 object-contain"
                  />
                  <p className="font-prompt text-[9pt] text-slate-600 m-0">
                    สงวนลิขสิทธิ์ พ.ศ. 2569 โดย นายจิรวัฒน์ เดชเส้ง (ครูอ้น) • เผยแพร่ฟรีเพื่อพัฒนาการศึกษาไทยที่ www.aiaon.tech/playbook
                  </p>
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
