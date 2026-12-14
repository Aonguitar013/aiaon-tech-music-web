"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

interface AiExplanation4D {
  correct: string;
  trapCaught: string;
  tutorTrick: string;
  keyConcept: string;
}

interface EbookQuestion {
  id: number;
  category: string;
  subject: string;
  subtopic: string;
  isTrap?: boolean;
  is_boss?: boolean;
  trapRate: string;
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  legalRef: string;
  aiExplanation: AiExplanation4D;
}

interface TopTrapItem {
  id: number;
  category: string;
  subject: string;
  subtopic: string;
  trapRate: string;
  trapCaught: string;
  tutorTrick: string;
}

interface LockedTeaser {
  id: number;
  category: string;
  subject: string;
  subtopic: string;
  trapRate: string;
  is_boss: boolean;
}

interface CheatSheetPart {
  part: string;
  color: string;
  bullets: string[];
}

interface EbookApiResponse {
  ok: boolean;
  slug: string;
  arenaName: string;
  bookTitle: string;
  mascotName: string;
  authenticated: boolean;
  userEmail: string;
  displayName: string;
  isPro: boolean;
  unlocked: boolean;
  totalQuestions: number;
  sampleCount: number;
  lockedCount: number;
  pricing: {
    standardPriceThb: number;
    proMemberPriceThb: number;
    activePriceThb: number;
    activePlanId: "ebook_149" | "ebook_99";
    promptPayNumber: string;
  };
  categories: string[];
  cheatSheet: CheatSheetPart[];
  topTraps: TopTrapItem[];
  questions: EbookQuestion[];
  lockedTeasers: LockedTeaser[];
  error?: string;
}

const THAI_LABELS = ["ก", "ข", "ค", "ง"] as const;
const BOOKMARK_KEY = "aiaon_ebook_tgatpro_bookmarks_v1";
const THEME_KEY = "aiaon_ebook_theme_v1";

export function ArenaLivingBookReader({
  initialPart = "all",
}: {
  initialPart?: string;
}) {
  const [data, setData] = useState<EbookApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Reader UX state
  const [darkMode, setDarkMode] = useState(false);
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const [tocOpen, setTocOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [revealAll, setRevealAll] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [pickedOptions, setPickedOptions] = useState<Record<number, number>>({});
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [toast, setToast] = useState<string>("");

  // Checkout Modal State (Standalone Account-Bound Auto-Unlock)
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string>("");
  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }, []);

  const fetchBookData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tgatpro/ebook", { cache: "no-store" });
      const json: EbookApiResponse = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "ไม่สามารถโหลดข้อมูล E-Book ได้ในขณะนี้");
      } else {
        setData(json);
        setErrorMsg("");
      }
    } catch {
      setErrorMsg("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณาลองรีเฟรชหน้าใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookData();
    try {
      const savedBm = localStorage.getItem(BOOKMARK_KEY);
      if (savedBm) setBookmarks(JSON.parse(savedBm));
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") setDarkMode(true);
    } catch {
      // ignore storage error
    }
  }, [fetchBookData]);

  // Pre-filter category if linked from arena (e.g. ?part=tgat1)
  useEffect(() => {
    if (!data || !initialPart || initialPart === "all") return;
    const lower = initialPart.toLowerCase();
    const matched = data.categories.find((c) => c.toLowerCase().includes(lower));
    if (matched) setActiveCategory(matched);
  }, [data, initialPart]);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  const toggleBookmark = (qId: number) => {
    setBookmarks((prev) => {
      const exists = prev.includes(qId);
      const next = exists ? prev.filter((id) => id !== qId) : [...prev, qId];
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast(exists ? `นำข้อ ${qId} ออกจากที่คั่นหน้าแล้ว` : `🔖 คั่นหน้าข้อ ${qId} ไว้ทวนแล้ว`);
      return next;
    });
  };

  const filteredQuestions = useMemo(() => {
    if (!data) return [];
    return data.questions.filter((q) => {
      if (activeCategory !== "all" && q.category !== activeCategory) return false;
      if (showBookmarksOnly && !bookmarks.includes(q.id)) return false;
      return true;
    });
  }, [data, activeCategory, showBookmarksOnly, bookmarks]);

  const handlePickOption = (qId: number, optIndex: number) => {
    setPickedOptions((prev) => ({ ...prev, [qId]: optIndex }));
    setRevealedIds((prev) => ({ ...prev, [qId]: true }));
  };

  const handleCopyPromptPay = () => {
    const num = data?.pricing.promptPayNumber || "0987262942";
    navigator.clipboard?.writeText(num);
    showToast(`📋 คัดลอกเบอร์พร้อมเพย์ ${num} แล้ว`);
  };

  const handleSlipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFile(file);
    setVerifyFeedback(null);
    const reader = new FileReader();
    reader.onload = () => setSlipPreview(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleVerifySlip = async () => {
    if (!data || !slipFile) {
      setVerifyFeedback({ type: "error", text: "กรุณาเลือกรูปสลิปโอนเงินก่อนกดตรวจสอบครับ" });
      return;
    }
    setVerifying(true);
    setVerifyFeedback({ type: "info", text: "กำลังตรวจสอบสลิปผ่านระบบธนาคารอัตโนมัติ..." });

    try {
      const fd = new FormData();
      fd.append("plan", data.pricing.activePlanId);
      fd.append("slip", slipFile);

      const res = await fetch("/api/tgatpro/verify-slip", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();

      if (json.success && json.verified) {
        setVerifyFeedback({
          type: "success",
          text: json.message || "ปลดล็อก E-Book ครบ 400 ข้อตลอดชีพสำเร็จแล้ว!",
        });
        showToast("🎉 ปลดล็อกครบ 400 ข้อแล้ว!");
        await fetchBookData();
        setTimeout(() => {
          setCheckoutOpen(false);
          setSlipFile(null);
          setSlipPreview("");
        }, 1600);
      } else {
        setVerifyFeedback({
          type: "error",
          text: json.error || "สลิปไม่ผ่านการตรวจสอบ กรุณาตรวจสอบยอดเงินหรือติดต่อ LINE @deu6776s",
        });
      }
    } catch {
      setVerifyFeedback({
        type: "error",
        text: "เกิดข้อผิดพลาดระหว่างเชื่อมต่อ กรุณาลองใหม่อีกครั้งครับ",
      });
    } finally {
      setVerifying(false);
    }
  };

  const fontSizeClass =
    fontScale === "sm"
      ? "text-[13.5px]"
      : fontScale === "lg"
      ? "text-[16.5px]"
      : "text-[15px]";

  const bgMain = darkMode ? "bg-[#0F172A] text-[#F1F5F9]" : "bg-[#FAF8F5] text-[#1E293B]";
  const cardBg = darkMode
    ? "bg-[#1E293B] border-[#334155]"
    : "bg-white border-[#E2E8F0]";
  const mutedText = darkMode ? "text-[#94A3B8]" : "text-[#475569]";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E2E8F0] rounded-3xl px-8 py-7 text-center shadow-xs max-w-sm w-full space-y-2">
          <div className="text-2xl">🍊</div>
          <div className="font-bold text-[#C2410C] text-base">
            กำลังเปิดคัมภีร์ดักหลอก TGAT 1-2-3...
          </div>
          <div className="text-xs text-[#64748B]">
            เตรียมโหมดอ่านถนอมสายตา &amp; เฉลย 4 มิติฉบับ Living Book
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="bg-white border border-[#FECACA] rounded-3xl p-6 text-center max-w-md w-full space-y-4">
          <div className="text-3xl">⚠️</div>
          <div className="font-bold text-[#991B1B]">{errorMsg || "ไม่พบข้อมูลหนังสือ"}</div>
          <button
            type="button"
            onClick={fetchBookData}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#C2410C] text-white font-bold text-sm"
          >
            ลองโหลดใหม่อีกครั้ง
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen overflow-x-hidden transition-colors duration-200 ${bgMain}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#0F172A] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg border border-white/15">
          {toast}
        </div>
      )}

      {/* STICKY READER HEADER (Inspired by /playbook) */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md print:hidden ${
          darkMode
            ? "bg-[#0F172A]/90 border-[#334155]"
            : "bg-[#FAF8F5]/95 border-[#E2E8F0]"
        }`}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/TGATPro"
              className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                darkMode
                  ? "bg-[#1E293B] border-[#334155] text-[#F1F5F9]"
                  : "bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#FFF7ED]"
              }`}
            >
              ← <span className="hidden sm:inline">สนามสอบ</span>
            </Link>
            <button
              type="button"
              onClick={() => setTocOpen(true)}
              className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                darkMode
                  ? "bg-[#1E293B] border-[#334155] text-[#FDE68A]"
                  : "bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]"
              }`}
            >
              ☰ สารบัญ
            </button>
            <span className="font-bold text-xs sm:text-sm truncate hidden md:inline">
              🍊 คัมภีร์ดักหลอก TGAT 1-2-3
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setFontScale((s) => (s === "sm" ? "md" : s === "md" ? "lg" : "sm"))
              }
              title="ปรับขนาดตัวอักษร"
              className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold ${
                darkMode
                  ? "bg-[#1E293B] border-[#334155]"
                  : "bg-white border-[#CBD5E1] text-[#334155]"
              }`}
            >
              ก{fontScale === "sm" ? "-" : fontScale === "lg" ? "+" : ""}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title="สลับโหมดสว่าง/มืด"
              className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold ${
                darkMode
                  ? "bg-[#1E293B] border-[#334155] text-[#FDE68A]"
                  : "bg-white border-[#CBD5E1] text-[#334155]"
              }`}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
            {data.unlocked ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[38px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                🖨️ <span className="hidden sm:inline">เซฟ PDF / GoodNotes</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="min-h-[38px] px-3 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-bold inline-flex items-center gap-1 shadow-xs"
              >
                🔓 ปลดล็อก {data.pricing.activePriceThb}฿
              </button>
            )}
          </div>
        </div>
      </header>

      {/* SLIDE-OVER TOC DRAWER */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-start print:hidden"
          onClick={() => setTocOpen(false)}
        >
          <div
            className={`w-80 max-w-[85vw] h-full p-5 overflow-y-auto shadow-2xl space-y-4 ${
              darkMode ? "bg-[#0F172A] text-white" : "bg-[#FAF8F5] text-[#0F172A]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3 border-[#CBD5E1]/40">
              <div className="font-bold text-sm">☰ สารบัญ Living E-Book</div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                className="w-9 h-9 rounded-full border border-[#CBD5E1]/50 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <nav className="space-y-2 text-xs font-bold">
              <a
                href="#top-traps"
                onClick={() => setTocOpen(false)}
                className="block p-3 rounded-xl bg-[#FFF7ED] text-[#9A3412] border border-[#FDBA74]"
              >
                🔥 Top {data.topTraps.length} จุดดักหลอกตัวท็อป
              </a>
              <a
                href="#cheat-sheet"
                onClick={() => setTocOpen(false)}
                className="block p-3 rounded-xl bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]"
              >
                ⚡ 1-Page Exam-Day Cheat Sheet
              </a>
              <div className="pt-2 text-[11px] uppercase tracking-wider opacity-60">
                เลือกกรองตามพาร์ทข้อสอบ
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setShowBookmarksOnly(false);
                  setTocOpen(false);
                  document.getElementById("questions-zone")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full text-left p-2.5 rounded-xl border border-[#CBD5E1]/50"
              >
                📚 รวมทุกพาร์ท ({data.questions.length} ข้อที่เปิดอ่านได้)
              </button>
              {data.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setShowBookmarksOnly(false);
                    setTocOpen(false);
                    document.getElementById("questions-zone")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-[#CBD5E1]/50"
                >
                  • {cat}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowBookmarksOnly(true);
                  setActiveCategory("all");
                  setTocOpen(false);
                  document.getElementById("questions-zone")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full text-left p-2.5 rounded-xl bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40"
              >
                🔖 ข้อที่คั่นหน้าไว้ ({bookmarks.length} ข้อ)
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="max-w-4xl mx-auto px-3 sm:px-5 py-6 space-y-7">
        {/* 1. COVER HERO */}
        <section
          className={`rounded-3xl border-2 p-5 sm:p-7 shadow-xs ${
            darkMode
              ? "bg-gradient-to-br from-[#1E293B] to-[#0F172A] border-[#C2410C]/60"
              : "bg-gradient-to-br from-[#FFFDF9] via-[#FFF7ED] to-[#FEF3C7]/60 border-[#FDBA74]"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[#C2410C] text-white">
                  🍊 AiAon Arena Living E-Book
                </span>
                <span
                  className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                    data.unlocked
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : "bg-white text-[#9A3412] border-[#FDBA74]"
                  }`}
                >
                  {data.unlocked
                    ? `✅ ปลดล็อกครบ ${data.totalQuestions} ข้อตลอดชีพแล้ว`
                    : `📖 โหมดทดลองอ่านฟรี ${data.sampleCount} ข้อตัวท็อป`}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                คัมภีร์ดักหลอก TGAT 1-2-3{" "}
                <span className="text-[#C2410C]">เฉลย 4 มิติ</span>
              </h1>
              <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                อ่านลื่นเหมือนหนังสือบนมือถือและ iPad — ซ่อนเฉลยฝึกคิดก่อนแล้วกดเปิดดูจุดดักหลอก +
                สูตรจำ{data.mascotName}ได้ในคลิกเดียว พร้อมคั่นหน้าทวนก่อนสอบ (แยกขายอิสระ ไม่บังคับพ่วง PRO Pass!)
              </p>

              <div className="flex flex-wrap gap-2 pt-1 print:hidden">
                <a
                  href="#questions-zone"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                >
                  📝 เริ่มอ่านตัวอย่างฟรีเลย →
                </a>
                {!data.unlocked && (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    🔓 ปลดล็อกครบ {data.totalQuestions} ข้อ ({data.pricing.activePriceThb} ฿ ตลอดชีพ)
                  </button>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-center gap-3 shrink-0 self-center">
              <img
                src="/tgatpro/assets/cat-tutor.webp"
                alt={data.mascotName}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-contain bg-[#FFF7ED] border-2 border-[#FDBA74] p-1.5 shadow-xs"
              />
              <div className="text-left sm:text-center">
                <div className="font-extrabold text-xs text-[#C2410C]">{data.mascotName}</div>
                <div className={`text-[11px] ${mutedText}`}>ติวเตอร์แมวส้มสาย TCAS</div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. TOP TRAPS (FRONT-LOADED HOOK) */}
        <section id="top-traps" className="space-y-3 scroll-mt-16">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold">
                🔥 Top {data.topTraps.length} จุดดักหลอกที่ DEK69–71 ตกม้าตายบ่อยสุด
              </h2>
              <p className={`text-xs ${mutedText}`}>
                อ่านทวนหน้านี้ก่อนลุยโจทย์ ลดพลาดคะแนนฟรีทันที!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.topTraps.slice(0, 6).map((t, idx) => (
              <div key={t.id} className={`rounded-2xl border p-4 space-y-2 ${cardBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-[#0F172A] text-[#FDE68A]">
                      #{idx + 1}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700">
                      พลาด {t.trapRate}
                    </span>
                    <span className={`text-[11px] font-semibold ${mutedText}`}>{t.subject}</span>
                  </div>
                  <a
                    href={`#book-q-${t.id}`}
                    onClick={() => {
                      setActiveCategory("all");
                      setShowBookmarksOnly(false);
                    }}
                    className="text-[11px] font-bold text-[#C2410C] hover:underline shrink-0"
                  >
                    ไปข้อ {t.id} →
                  </a>
                </div>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  <strong className="text-rose-600">⚠️ จุดหลอก:</strong> {t.trapCaught}
                </p>
                <div className="text-xs leading-relaxed rounded-xl bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA] px-3 py-2">
                  <strong>🍊 {data.mascotName}:</strong> {t.tutorTrick}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. 1-PAGE EXAM-DAY CHEAT SHEET */}
        <section id="cheat-sheet" className="space-y-3 scroll-mt-16">
          <h2 className="text-lg sm:text-xl font-extrabold">
            ⚡ 1-Page Exam-Day Cheat Sheet (แผ่นสรุปพกหน้าห้องสอบ)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {data.cheatSheet.map((part) => (
              <div
                key={part.part}
                className={`rounded-2xl border p-4 space-y-2 ${cardBg}`}
                style={{ borderTopWidth: "4px", borderTopColor: part.color }}
              >
                <h3 className="font-extrabold text-sm" style={{ color: part.color }}>
                  {part.part}
                </h3>
                <ul className={`list-disc pl-4 space-y-1.5 text-xs leading-relaxed ${mutedText}`}>
                  {part.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 4. FILTER & ACTIVE RECALL CONTROLS */}
        <section id="questions-zone" className="space-y-4 scroll-mt-16">
          <div className={`rounded-2xl border p-3.5 space-y-3 print:hidden ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-sm">
                📝 โซนฝึกอ่าน &amp; เฉลย 4 มิติ ({filteredQuestions.length} ข้อ)
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRevealAll((v) => !v)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border ${
                    revealAll
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : darkMode
                      ? "bg-[#0F172A] border-[#334155]"
                      : "bg-[#FAF8F5] border-[#CBD5E1] text-[#334155]"
                  }`}
                >
                  {revealAll ? "🙈 ซ่อนเฉลยทั้งหมด" : "👁️ เปิดเฉลยทั้งหมด"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookmarksOnly((v) => !v)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border ${
                    showBookmarksOnly
                      ? "bg-[#F59E0B] text-[#0F172A] border-[#D97706]"
                      : darkMode
                      ? "bg-[#0F172A] border-[#334155]"
                      : "bg-[#FAF8F5] border-[#CBD5E1] text-[#334155]"
                  }`}
                >
                  🔖 ที่คั่นไว้ ({bookmarks.length})
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border ${
                  activeCategory === "all"
                    ? "bg-[#C2410C] text-white border-[#C2410C]"
                    : darkMode
                    ? "bg-[#0F172A] border-[#334155]"
                    : "bg-[#FAF8F5] border-[#CBD5E1] text-[#334155]"
                }`}
              >
                รวมทุกพาร์ท
              </button>
              {data.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border ${
                    activeCategory === cat
                      ? "bg-[#C2410C] text-white border-[#C2410C]"
                      : darkMode
                      ? "bg-[#0F172A] border-[#334155]"
                      : "bg-[#FAF8F5] border-[#CBD5E1] text-[#334155]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* QUESTION CARDS */}
          {filteredQuestions.length === 0 ? (
            <div className={`rounded-2xl border p-8 text-center text-sm ${cardBg} ${mutedText}`}>
              ยังไม่มีข้อสอบในตัวกรองนี้ครับ (ลองกด &quot;รวมทุกพาร์ท&quot; หรือคั่นหน้าข้อที่อยากทวนก่อนนะครับ)
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const isRevealed = revealAll || Boolean(revealedIds[q.id]);
                const picked = pickedOptions[q.id];
                const isBookmarked = bookmarks.includes(q.id);

                return (
                  <article
                    key={q.id}
                    id={`book-q-${q.id}`}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 scroll-mt-20 break-inside-avoid ${cardBg}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#C2410C] text-white">
                          ข้อที่ {q.id}
                        </span>
                        {q.is_boss && (
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                            👑 BOSS
                          </span>
                        )}
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700">
                          ดักหลอก {q.trapRate}
                        </span>
                        <span className={`text-[11px] font-semibold ${mutedText}`}>
                          {q.subject} • {q.subtopic}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(q.id)}
                        className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border shrink-0 print:hidden ${
                          isBookmarked
                            ? "bg-amber-100 text-amber-900 border-amber-400"
                            : darkMode
                            ? "bg-[#0F172A] border-[#334155] text-[#94A3B8]"
                            : "bg-[#FAF8F5] border-[#CBD5E1] text-[#64748B]"
                        }`}
                      >
                        {isBookmarked ? "🔖 คั่นแล้ว" : "🔖 คั่นหน้า"}
                      </button>
                    </div>

                    <div className={`font-semibold whitespace-pre-line leading-relaxed ${fontSizeClass}`}>
                      {q.question}
                    </div>

                    {/* Interactive Options (Click to self-test!) */}
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, oi) => {
                        const isCorrectOpt = oi === q.answerIndex;
                        const isPicked = picked === oi;
                        let optStyle = darkMode
                          ? "bg-[#0F172A] border-[#334155] hover:border-[#C2410C]"
                          : "bg-[#FAF8F5] border-[#E2E8F0] hover:border-[#C2410C]";

                        if (isRevealed) {
                          if (isCorrectOpt) {
                            optStyle =
                              "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold";
                          } else if (isPicked && !isCorrectOpt) {
                            optStyle = "bg-rose-50 border-rose-400 text-rose-950";
                          }
                        }

                        return (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => handlePickOption(q.id, oi)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${optStyle} ${fontSizeClass}`}
                          >
                            <span className="w-6 h-6 rounded-full border border-current/30 text-xs font-extrabold inline-flex items-center justify-center shrink-0 mt-0.5">
                              {THAI_LABELS[oi]}
                            </span>
                            <span className="leading-snug">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Toggle 4D Explanation */}
                    <div className="pt-1 flex items-center justify-between gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [q.id]: !isRevealed }))
                        }
                        className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFF7ED] hover:bg-[#FED7AA] border border-[#FDBA74] text-[#9A3412] text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        {isRevealed ? "▲ ซ่อนเฉลย 4 มิติ" : "🔎 เปิดดูเฉลย 4 มิติ"}
                      </button>
                      {isRevealed && (
                        <span className="text-xs font-extrabold text-emerald-600">
                          ✅ เฉลย: {THAI_LABELS[q.answerIndex]}
                        </span>
                      )}
                    </div>

                    {/* 4-DIMENSION EXPLANATION */}
                    {isRevealed && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#CBD5E1]/40">
                        <div className="rounded-xl p-3 bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs leading-relaxed space-y-1">
                          <div className="font-extrabold">1. ✅ เหตุผลที่ถูก</div>
                          <div>{q.aiExplanation.correct}</div>
                        </div>
                        <div className="rounded-xl p-3 bg-rose-50 border border-rose-200 text-rose-950 text-xs leading-relaxed space-y-1">
                          <div className="font-extrabold">
                            2. ⚠️ จุดดักหลอก (พลาด {q.trapRate})
                          </div>
                          <div>{q.aiExplanation.trapCaught}</div>
                        </div>
                        <div className="rounded-xl p-3 bg-orange-50 border border-orange-200 text-orange-950 text-xs leading-relaxed space-y-1">
                          <div className="font-extrabold">
                            3. 🍊 สูตรจำ{data.mascotName}
                          </div>
                          <div>{q.aiExplanation.tutorTrick}</div>
                        </div>
                        <div className="rounded-xl p-3 bg-blue-50 border border-blue-200 text-blue-950 text-xs leading-relaxed space-y-1">
                          <div className="font-extrabold">4. 📘 แก่นความรู้ &amp; อ้างอิง</div>
                          <div className="font-semibold">{q.aiExplanation.keyConcept}</div>
                          <div className="text-[11px] opacity-80">{q.legalRef}</div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* 5. ZERO-TRUST PAYWALL FOR REMAINING 376 QUESTIONS */}
          {!data.unlocked && (
            <div className="relative rounded-3xl border-2 border-[#FDBA74] overflow-hidden mt-6 print:hidden">
              {/* Server-Safe Blurred Teaser Metadata ONLY (0 real questions leaked!) */}
              <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 opacity-45 blur-[2px] select-none pointer-events-none">
                {data.lockedTeasers.slice(0, 6).map((t) => (
                  <div
                    key={t.id}
                    className={`rounded-2xl border p-4 space-y-2 ${cardBg}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#C2410C] text-white">
                        ข้อที่ {t.id}
                      </span>
                      <span className="text-[11px] font-bold text-rose-600">
                        ดักหลอก {t.trapRate}
                      </span>
                    </div>
                    <div className="text-xs font-bold">{t.subject} • {t.subtopic}</div>
                    <div className="h-3 bg-slate-300/70 rounded w-full" />
                    <div className="h-3 bg-slate-300/70 rounded w-4/5" />
                    <div className="h-3 bg-slate-300/70 rounded w-3/5" />
                  </div>
                ))}
              </div>

              {/* Clean Standalone Unlock CTA Overlay */}
              <div className="bg-gradient-to-t from-[#0F172A] via-[#0F172A]/95 to-[#0F172A]/80 text-white p-6 sm:p-8 text-center space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                  🔒 เหลืออีก {data.lockedCount} ข้อ (ครบ 400 ข้อ + เฉลย 4 มิติทุกข้อ)
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold">
                  ปลดล็อกคัมภีร์ดักหลอก TGAT 1-2-3 ฉบับเต็มตลอดชีพ!
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                  <strong>ขายแยกอิสระ ไม่บังคับซื้อพ่วงกับ PRO Pass</strong> — จ่ายครั้งเดียวอ่านได้ตลอดชีพบนมือถือ/iPad
                  + กดเซฟ PDF ลง GoodNotes ได้เลย ผูกสิทธิ์ติดบัญชี Google ปลอดภัย 100%
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-extrabold text-sm shadow-lg"
                  >
                    🔓 ปลดล็อกครบ 400 ข้อ —{" "}
                    {data.isPro ? (
                      <>
                        <span className="line-through opacity-60 mr-1">
                          {data.pricing.standardPriceThb}฿
                        </span>
                        {data.pricing.proMemberPriceThb} ฿ (ราคาพิเศษสมาชิก PRO!)
                      </>
                    ) : (
                      `${data.pricing.standardPriceThb} ฿ (จ่ายครั้งเดียวตลอดชีพ)`
                    )}
                  </button>
                  <Link
                    href="/TGATPro"
                    className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center"
                  >
                    🍊 กลับไปซ้อมจับเวลาในสนาม TGATPro
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* STANDALONE ACCOUNT-BOUND AUTO-UNLOCK MODAL */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:hidden"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="bg-white text-[#0F172A] rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-[#E2E8F0] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-[#C2410C]">
                  🔓 ปลดล็อกผูกติดบัญชี (อัตโนมัติใน 3 วิ)
                </div>
                <h3 className="font-extrabold text-lg">
                  E-Book คัมภีร์ดักหลอก TGAT 400 ข้อ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#E2E8F0] font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#9A3412]">
                  {data.isPro
                    ? "👑 สิทธิพิเศษสมาชิก TGATPro PRO"
                    : "📚 แพ็กเกจ E-Book ขายแยกอิสระ (ตลอดชีพ)"}
                </div>
                <div className="text-[11px] text-[#7C2D12]">
                  อ่านครบ 400 ข้อบนเว็บตลอดชีพ + เซฟ PDF ลง GoodNotes
                </div>
              </div>
              <div className="text-right shrink-0">
                {data.isPro && (
                  <div className="text-[11px] line-through text-[#9A3412]/60">
                    {data.pricing.standardPriceThb} ฿
                  </div>
                )}
                <div className="text-xl font-extrabold text-[#C2410C]">
                  {data.pricing.activePriceThb} ฿
                </div>
              </div>
            </div>

            {!data.authenticated ? (
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] p-4 text-center space-y-3">
                <div className="text-xs text-[#334155] leading-relaxed">
                  กรุณาเข้าสู่ระบบก่อนโอนเงิน เพื่อให้สิทธิ์อ่านครบ 400 ข้อผูกติดบัญชีของคุณถาวร
                  (เปิดอ่านได้ทั้งมือถือ iPad และคอม)
                </div>
                <Link
                  href="/login?next=/arenas/tgatpro/book"
                  className="w-full min-h-[46px] rounded-xl bg-[#0F172A] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
                >
                  🔐 เข้าสู่ระบบด้วย Google / LINE (1 คลิก)
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-semibold">
                  ✅ ล็อกอินแล้ว: {data.userEmail || data.displayName || "บัญชีสมาชิก"}
                </div>

                {/* ThaiQR PromptPay */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAF8F5] p-4 text-center space-y-2">
                  <div className="text-xs font-extrabold text-[#0F172A]">
                    สแกน ThaiQR พร้อมเพย์ ยอด{" "}
                    <span className="text-[#C2410C]">{data.pricing.activePriceThb}.00 ฿</span>
                  </div>
                  <img
                    src={`https://promptpay.io/${data.pricing.promptPayNumber}/${data.pricing.activePriceThb}.png`}
                    alt="ThaiQR PromptPay"
                    className="w-44 h-44 mx-auto rounded-xl bg-white p-2 border border-[#CBD5E1]"
                  />
                  <div className="text-[11px] text-[#475569]">
                    ชื่อบัญชี: <strong>นายจิรวัฒน์ เดชเส้ง (AiAon Tech)</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPromptPay}
                    className="min-h-[38px] px-3 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold text-[#334155]"
                  >
                    📋 คัดลอกเบอร์พร้อมเพย์ {data.pricing.promptPayNumber}
                  </button>
                </div>

                {/* Slip Uploader */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#0F172A]">
                    แนบสลิปโอนเงินเพื่อปลดล็อกทันที (อัตโนมัติ 24 ชม.):
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSlipSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[44px] rounded-xl border-2 border-dashed border-[#CBD5E1] hover:border-[#C2410C] bg-[#FAF8F5] text-xs font-bold text-[#475569] px-3 py-2.5"
                  >
                    {slipFile ? `📎 เลือกแล้ว: ${slipFile.name}` : "📤 กดเลือกรูปสลิปจากเครื่อง"}
                  </button>
                  {slipPreview && (
                    <img
                      src={slipPreview}
                      alt="Slip Preview"
                      className="max-h-36 mx-auto rounded-xl border border-[#CBD5E1]"
                    />
                  )}
                </div>

                {verifyFeedback && (
                  <div
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold border ${
                      verifyFeedback.type === "success"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : verifyFeedback.type === "error"
                        ? "bg-rose-50 text-rose-800 border-rose-300"
                        : "bg-blue-50 text-blue-800 border-blue-300"
                    }`}
                  >
                    {verifyFeedback.text}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!slipFile || verifying}
                  onClick={handleVerifySlip}
                  className="w-full min-h-[48px] rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 text-white font-extrabold text-sm shadow-xs"
                >
                  {verifying
                    ? "⏳ กำลังตรวจสลิปอัตโนมัติ..."
                    : `✅ ยืนยันสลิป & ปลดล็อกทันที (${data.pricing.activePriceThb} ฿)`}
                </button>
              </div>
            )}

            <div className="text-[11px] text-center text-[#64748B]">
              พบปัญหาหรืออยากโอนผ่านแอดมิน ทัก LINE OA: <strong>@deu6776s</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
