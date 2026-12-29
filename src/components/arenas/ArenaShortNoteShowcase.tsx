"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ArenaShortNoteConfig } from "@/data/arena-shortnotes";
import { getRelatedShortNoteVolumes } from "@/data/arena-shortnotes-volumes";

interface ShortNoteStatusPayload {
  ok: boolean;
  slug: string;
  shortnoteId: string;
  arenaName: string;
  arenaUrl: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  mascotName: string;
  mascotImage: string;
  accentColor: string;
  accentDark: string;
  accentSoftBg: string;
  accentBorder: string;
  pagesCount: number;
  previewImages: [string, string];
  highlights: string[];
  lockedPageTitles: string[];
  authenticated: boolean;
  userEmail: string;
  displayName: string;
  isPro: boolean;
  unlocked: boolean;
  pricing: {
    standardPriceThb: number;
    proPriceThb: number;
    activePriceThb: number;
    activePlanId: "shortnote_49" | "shortnote_39";
    promptPayNumber: string;
  };
  downloadUrl: string | null;
}

async function compressSlipIfNeeded(file: File): Promise<File> {
  if (file.size <= 1.2 * 1024 * 1024 || !file.type.startsWith("image/")) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1200;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(new File([blob], "slip.jpg", { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.78
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function ArenaShortNoteShowcase({
  initialConfig,
}: {
  initialConfig: ArenaShortNoteConfig;
}) {
  const [status, setStatus] = useState<ShortNoteStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePreviewIdx, setActivePreviewIdx] = useState<number>(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreviewUrl, setSlipPreviewUrl] = useState<string>("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string>("");
  const [verifySuccess, setVerifySuccess] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string>("");

  const checkoutRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(
        `/api/arenas/shortnote/status?slug=${encodeURIComponent(initialConfig.slug)}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as ShortNoteStatusPayload;
      if (json.ok) {
        setStatus(json);
      }
    } catch {
      // Fall back gracefully to initialConfig
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConfig.slug]);

  useEffect(() => {
    return () => {
      if (slipPreviewUrl) URL.revokeObjectURL(slipPreviewUrl);
    };
  }, [slipPreviewUrl]);

  const unlocked = Boolean(status?.unlocked);
  const authenticated = Boolean(status?.authenticated);
  const isPro = Boolean(status?.isPro);
  const activePrice = status?.pricing.activePriceThb ?? initialConfig.standardPriceThb;
  const activePlanId = status?.pricing.activePlanId ?? "shortnote_49";
  const promptPayNumber = status?.pricing.promptPayNumber ?? initialConfig.promptPayNumber;
  const downloadUrl =
    status?.downloadUrl ||
    `/api/arenas/shortnote/download?slug=${encodeURIComponent(initialConfig.slug)}`;

  const handleCopyPromptPay = () => {
    navigator.clipboard?.writeText(promptPayNumber);
    showToast(`📋 คัดลอกเบอร์พร้อมเพย์ ${promptPayNumber} แล้ว`);
  };

  const handleSlipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setVerifyError("");
    setVerifySuccess("");
    if (!file) {
      setSlipFile(null);
      setSlipPreviewUrl("");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setVerifyError("รองรับเฉพาะไฟล์รูปภาพสลิป (JPG, PNG, WebP) เท่านั้นครับ");
      return;
    }
    if (slipPreviewUrl) URL.revokeObjectURL(slipPreviewUrl);
    setSlipFile(file);
    setSlipPreviewUrl(URL.createObjectURL(file));
  };

  const handleVerifySlip = async () => {
    if (!slipFile || verifying) return;
    setVerifying(true);
    setVerifyError("");
    setVerifySuccess("");

    try {
      const readyFile = await compressSlipIfNeeded(slipFile);
      const fd = new FormData();
      fd.append("slug", initialConfig.slug);
      fd.append("plan", activePlanId);
      fd.append("slip", readyFile);

      const res = await fetch("/api/arenas/shortnote/verify-slip", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();

      if (json.success && json.verified) {
        setVerifySuccess(
          json.message ||
            "🎉 ปลดล็อกชีตสรุปลายมือสำเร็จแล้ว! กดดาวน์โหลด PDF ฉบับเต็มได้เลยครับ"
        );
        setSlipFile(null);
        if (slipPreviewUrl) {
          URL.revokeObjectURL(slipPreviewUrl);
          setSlipPreviewUrl("");
        }
        await fetchStatus();
      } else {
        setVerifyError(
          json.error ||
            "ไม่สามารถตรวจสอบสลิปอัตโนมัติได้ กรุณาเช็กยอดโอนให้ตรงแล้วลองใหม่อีกครั้งครับ"
        );
      }
    } catch {
      setVerifyError(
        "การเชื่อมต่อขัดข้องชั่วคราว กรุณาลองอัปโหลดสลิปใหม่อีกครั้งครับ"
      );
    } finally {
      setVerifying(false);
    }
  };

  const scrollToCheckout = () => {
    checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Build unified page list (Pages 1-2 crisp free preview + Pages 3..N Zero-Trust blurred locked teasers)
  const allPages = Array.from({ length: initialConfig.pagesCount }, (_, idx) => {
    const pageNum = idx + 1;
    const isFreePreview = idx < 2;
    const lockedIdx = idx - 2;
    const hasBakedBlur = Boolean(
      !isFreePreview && initialConfig.lockedPreviewImages?.[lockedIdx]
    );
    const imgSrc = isFreePreview
      ? initialConfig.previewImages[idx as 0 | 1]
      : initialConfig.lockedPreviewImages?.[lockedIdx] ||
        initialConfig.previewImages[1];
    const title =
      idx === 0
        ? "หน้า 1 — ปกสมุดสันห่วงลายมือ"
        : idx === 1
          ? "หน้า 2 — เนื้อหาลายมือจริง (ตัวอย่างฟรี)"
          : initialConfig.lockedPageTitles[lockedIdx] || `หน้า ${pageNum}`;
    return {
      idx,
      pageNum,
      isFreePreview,
      hasBakedBlur,
      imgSrc,
      title,
    };
  });

  const activePage = allPages[activePreviewIdx] || allPages[0];
  const relatedVolumes = getRelatedShortNoteVolumes(initialConfig.slug);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F172A] overflow-x-hidden pb-16">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#0F172A] text-white text-xs font-bold shadow-xl">
          {toastMsg}
        </div>
      )}

      {/* Sticky Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <a
            href={initialConfig.arenaUrl}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#334155] hover:text-[#0F172A] transition-colors min-h-[40px]"
          >
            <span aria-hidden="true">←</span>
            <span>กลับสนามสอบ {initialConfig.arenaName}</span>
          </a>

          <div className="flex items-center gap-2">
            {unlocked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
                ✅ ปลดล็อกแล้ว
              </span>
            ) : (
              <button
                type="button"
                onClick={scrollToCheckout}
                style={{
                  backgroundColor: initialConfig.accentColor,
                }}
                className="min-h-[36px] px-3.5 rounded-full text-white text-xs font-extrabold shadow-sm hover:opacity-95 transition-opacity"
              >
                ปลดล็อก {initialConfig.pagesCount} หน้า • {activePrice} ฿
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6 sm:pt-8 space-y-6">
        {/* Multi-Volume Series Switcher (Vol.1 / Vol.2 / Vol.3) */}
        {relatedVolumes.length > 1 && (
          <nav
            aria-label="เลือกเล่มชีตสรุปลายมือ"
            className="flex flex-wrap items-center gap-2 bg-white rounded-2xl border border-[#E2E8F0] p-2 shadow-sm"
          >
            <span className="text-[11px] font-extrabold text-[#64748B] px-2">
              📚 ชุด {initialConfig.arenaName} ({relatedVolumes.length} เล่ม):
            </span>
            {relatedVolumes.map((vol) => {
              const isCurrent = vol.slug === initialConfig.slug.toLowerCase();
              return (
                <Link
                  key={vol.slug}
                  href={`/arenas/${vol.slug}/shortnote`}
                  style={
                    isCurrent
                      ? {
                          backgroundColor: initialConfig.accentColor,
                          borderColor: initialConfig.accentColor,
                        }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                    isCurrent
                      ? "text-white shadow-sm"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]"
                  }`}
                >
                  <span className="font-extrabold">{vol.volLabel}</span>
                  <span className={isCurrent ? "text-white/90" : "text-[#64748B]"}>
                    • {vol.shortLabel}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Hero Card */}
        <section className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{
                    backgroundColor: initialConfig.accentSoftBg,
                    borderColor: initialConfig.accentBorder,
                    color: initialConfig.accentDark,
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold"
                >
                  📝 {initialConfig.badge}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                  👀 เปิดดูตัวอย่างฟรี 2 หน้าแรก
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] leading-snug">
                {initialConfig.title}
              </h1>

              <p className="text-sm text-[#475569] leading-relaxed">
                {initialConfig.subtitle}
              </p>
            </div>

            {/* Mascot Badge */}
            <div className="flex sm:flex-col items-center gap-3 sm:gap-1.5 shrink-0 bg-[#FAF8F5] border border-[#E2E8F0] rounded-2xl px-4 py-3">
              <img
                src={initialConfig.mascotImage}
                alt={initialConfig.mascotName}
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain"
              />
              <div className="sm:text-center">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  {initialConfig.mascotName}
                </div>
                <div className="text-[11px] text-[#64748B] font-medium">
                  สรุปจุดดักหลอก
                </div>
              </div>
            </div>
          </div>

          {/* Quick CTA Strip */}
          <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
            {unlocked ? (
              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <a
                  href={downloadUrl}
                  style={{ backgroundColor: initialConfig.accentColor }}
                  className="flex-1 sm:flex-none min-h-[46px] px-5 rounded-2xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
                >
                  <span>📥 ดาวน์โหลด PDF ฉบับเต็ม ({initialConfig.pagesCount} หน้า)</span>
                </a>
                <a
                  href={`${downloadUrl}&view=inline`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] text-[#0F172A] font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors"
                >
                  <span>📖 เปิดอ่านทันที</span>
                </a>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#0F172A]">
                    {activePrice} ฿
                  </span>
                  <span className="text-xs text-[#64748B] line-through">59 ฿</span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    {isPro
                      ? "👑 ราคาพิเศษสมาชิก PRO"
                      : "ซื้อครั้งเดียวตลอดชีพ"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={scrollToCheckout}
                  style={{ backgroundColor: initialConfig.accentColor }}
                  className="w-full sm:w-auto min-h-[46px] px-6 rounded-2xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
                >
                  <span>🔓 ปลดล็อกครบ {initialConfig.pagesCount} หน้า (รับไฟล์ PDF ทันที)</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Interactive Full-Deck Preview Viewer (Free 2 Pages + Blurred Padlock Pages 3..N) */}
        <section className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                👀 เปิดดูชีตสรุปลายมือครบทั้ง {initialConfig.pagesCount} หน้า (ดูฟรี 2 หน้าแรก)
              </h2>
              <p className="text-xs text-[#64748B]">
                คลิกดูทีละหน้าด้านล่างได้เลยครับ — หน้า 1–2 ดูชัดเต็มจอ • หน้า 3–{initialConfig.pagesCount} เบลอไว้รอปลดล็อก
              </p>
            </div>

            {/* Prev / Next Quick Pager */}
            <div className="inline-flex items-center gap-1.5 self-start sm:self-auto bg-[#F1F5F9] p-1 rounded-2xl">
              <button
                type="button"
                disabled={activePreviewIdx <= 0}
                onClick={() => setActivePreviewIdx((p) => Math.max(0, p - 1))}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-extrabold bg-white text-[#0F172A] shadow-2xs disabled:opacity-40"
              >
                ← ก่อนหน้า
              </button>
              <span className="px-2 text-xs font-extrabold text-[#0F172A] tabular-nums">
                หน้า {activePage.pageNum} / {initialConfig.pagesCount}
              </span>
              <button
                type="button"
                disabled={activePreviewIdx >= allPages.length - 1}
                onClick={() =>
                  setActivePreviewIdx((p) => Math.min(allPages.length - 1, p + 1))
                }
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-extrabold bg-white text-[#0F172A] shadow-2xs disabled:opacity-40"
              >
                ถัดไป →
              </button>
            </div>
          </div>

          {/* Main Active Page Stage */}
          <div className="relative rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-3 sm:p-5 flex justify-center">
            {activePage.isFreePreview ? (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="group relative block max-w-xl w-full rounded-xl overflow-hidden shadow-md border border-[#CBD5E1] focus:outline-none"
                aria-label="ขยายดูภาพตัวอย่างขนาดใหญ่"
              >
                <img
                  src={activePage.imgSrc}
                  alt={`${initialConfig.shortTitle} ${activePage.title}`}
                  className="w-full h-auto block"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600/95 text-white text-[11px] font-extrabold shadow-sm">
                  👁️ ตัวอย่างฟรี • หน้า {activePage.pageNum}
                </span>
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[#0F172A]/85 text-white text-[11px] font-bold backdrop-blur-sm group-hover:scale-105 transition-transform">
                  🔍 แตะเพื่อขยายเต็มจอ
                </span>
              </button>
            ) : (
              <div className="relative max-w-xl w-full rounded-xl overflow-hidden shadow-md border-2 border-[#D4AF37]/70 bg-white select-none">
                <img
                  src={activePage.imgSrc}
                  alt={`หน้า ${activePage.pageNum} (ล็อกอยู่)`}
                  draggable={false}
                  className={`w-full h-auto block pointer-events-none select-none ${
                    activePage.hasBakedBlur
                      ? "blur-[2px] scale-[1.02]"
                      : "blur-md scale-105 opacity-85"
                  }`}
                />

                {/* Frosted Padlock Overlay */}
                <div className="absolute inset-0 bg-[#0F172A]/28 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 sm:p-6 text-center">
                  <div className="max-w-sm w-full rounded-3xl bg-white/95 border-2 border-[#D4AF37] shadow-2xl p-5 sm:p-6 space-y-3">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] text-[#0F172A] flex items-center justify-center text-3xl shadow-md">
                      {unlocked ? "🔓" : "🔒"}
                    </div>

                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0F172A] text-[#FDE68A] border border-[#D4AF37] text-[10px] font-extrabold">
                        หน้า {activePage.pageNum} / {initialConfig.pagesCount} •{" "}
                        {unlocked ? "ปลดล็อกแล้ว" : "เนื้อหาเฉพาะฉบับเต็ม"}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug pt-0.5">
                        {activePage.title}
                      </h3>
                      {!unlocked && (
                        <p className="text-[11px] sm:text-xs text-[#475569] leading-relaxed">
                          หน้านี้ถูกล็อกและเบลอไว้ — ปลดล็อกครั้งเดียวได้ไฟล์ PDF คมชัดครบทั้ง {initialConfig.pagesCount} หน้าทันที
                        </p>
                      )}
                    </div>

                    {unlocked ? (
                      <a
                        href={`${downloadUrl}&view=inline`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ backgroundColor: initialConfig.accentColor }}
                        className="w-full min-h-[44px] px-4 rounded-2xl text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95"
                      >
                        <span>📖 เปิดอ่านหน้า {activePage.pageNum} ใน PDF ฉบับเต็ม →</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={scrollToCheckout}
                        className="w-full min-h-[46px] px-4 rounded-2xl bg-gradient-to-b from-[#FBBF24] to-[#D97706] hover:brightness-105 text-[#0F172A] border-b-4 border-[#92400E] active:translate-y-0.5 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-md transition-all"
                      >
                        <span>🔓 ปลดล็อกครบ {initialConfig.pagesCount} หน้า ({activePrice} ฿) →</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* All 10 Pages Visual Thumbnail Grid (Free 1–2 Crisp + Locked 3–10 Blurred with Padlock) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#0F172A]">
                🗂️ เลือกดูครบทั้ง {initialConfig.pagesCount} หน้า:
              </span>
              <span className="text-[11px] font-bold text-[#64748B]">
                👁️ ดูฟรี 2 หน้า • 🔒 ล็อก {initialConfig.pagesCount - 2} หน้า
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {allPages.map((pg) => {
                const isSelected = pg.idx === activePreviewIdx;
                const showLock = !pg.isFreePreview && !unlocked;
                return (
                  <button
                    key={pg.pageNum}
                    type="button"
                    onClick={() => setActivePreviewIdx(pg.idx)}
                    className={`group relative text-left rounded-2xl overflow-hidden border-2 transition-all bg-[#FAF8F5] ${
                      isSelected
                        ? "border-[#1E3A8A] ring-2 ring-[#1E3A8A]/20 shadow-md -translate-y-0.5"
                        : showLock
                          ? "border-[#E2E8F0] hover:border-[#D4AF37]"
                          : "border-emerald-300 hover:border-emerald-500"
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-white">
                      <img
                        src={pg.imgSrc}
                        alt={pg.title}
                        loading="lazy"
                        draggable={false}
                        className={`w-full h-full object-cover object-top transition-transform duration-200 ${
                          showLock
                            ? pg.hasBakedBlur
                              ? "blur-[1.5px] scale-[1.03]"
                              : "blur-sm scale-105 opacity-80"
                            : "group-hover:scale-[1.03]"
                        }`}
                      />

                      {pg.isFreePreview ? (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-extrabold shadow-xs">
                          👁️ ดูฟรี
                        </span>
                      ) : (
                        <div className="absolute inset-0 bg-[#0F172A]/28 flex flex-col items-center justify-center gap-1 p-1.5">
                          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#0F172A] flex items-center justify-center text-sm shadow-md border border-white/70">
                            {unlocked ? "🔓" : "🔒"}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full bg-[#0F172A]/85 text-[#FDE68A] text-[9px] font-extrabold">
                            {unlocked ? "เปิดแล้ว" : "ปลดล็อก"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="px-2 py-1.5 bg-white border-t border-[#E2E8F0]">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-extrabold text-[#0F172A]">
                          หน้า {pg.pageNum}
                        </span>
                        <span className="text-[10px]">
                          {pg.isFreePreview ? "✅" : unlocked ? "🔓" : "🔒"}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#475569] truncate mt-0.5">
                        {pg.title.replace(/^หน้า\s*\d+\s*—\s*/, "")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {initialConfig.highlights.map((text, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-3"
              >
                <span className="text-sm shrink-0 mt-0.5" aria-hidden="true">
                  ✨
                </span>
                <span className="text-xs text-[#334155] leading-relaxed font-medium">
                  {text}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Locked Pages 3..N Roadmap */}
        <section className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              📚 สิ่งที่ได้เพิ่มในหน้า 3 – {initialConfig.pagesCount} (ฉบับเต็ม PDF)
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-[#475569]">
              {unlocked ? "ปลดล็อกครบแล้ว" : `ล็อกอยู่ ${initialConfig.lockedPageTitles.length} หน้า`}
            </span>
          </div>

          <div className="space-y-2">
            {initialConfig.lockedPageTitles.map((pageTitle, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                  unlocked
                    ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                    : "bg-[#FAF8F5] border-[#E2E8F0] text-[#334155]"
                }`}
              >
                <span className="font-semibold leading-snug">{pageTitle}</span>
                <span className="shrink-0 text-xs font-extrabold">
                  {unlocked ? "✅" : "🔒"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Checkout / Instant Download Section */}
        <section
          ref={checkoutRef}
          className="bg-white rounded-3xl border-2 shadow-sm p-5 sm:p-7 space-y-5"
          style={{ borderColor: unlocked ? "#86EFAC" : initialConfig.accentBorder }}
        >
          {loading ? (
            <div className="py-8 text-center text-sm font-bold text-[#64748B]">
              ⏳ กำลังตรวจสอบสิทธิ์บัญชีของคุณ...
            </div>
          ) : unlocked ? (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 text-3xl">
                🎉
              </div>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  คุณปลดล็อก {initialConfig.shortTitle} เรียบร้อยแล้ว!
                </h2>
                <p className="text-xs sm:text-sm text-[#475569]">
                  สิทธิ์นี้ผูกกับบัญชี {status?.userEmail || status?.displayName || "ของคุณ"} ตลอดชีพ สามารถกลับมาดาวน์โหลดใหม่ได้ทุกเมื่อครับ
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <a
                  href={downloadUrl}
                  style={{ backgroundColor: initialConfig.accentColor }}
                  className="w-full sm:w-auto min-h-[48px] px-6 rounded-2xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95"
                >
                  📥 ดาวน์โหลดไฟล์ PDF ({initialConfig.pagesCount} หน้าเต็ม)
                </a>
                <a
                  href={`${downloadUrl}&view=inline`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[48px] px-5 rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] text-[#0F172A] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-slate-100"
                >
                  📖 เปิดอ่านในเบราว์เซอร์
                </a>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-left text-xs text-amber-950 leading-relaxed max-w-xl mx-auto">
                <div className="font-extrabold mb-0.5">💡 ทริกเปิดจดบน iPad / GoodNotes:</div>
                แตะปุ่ม <b>ดาวน์โหลดไฟล์ PDF</b> ด้านบน → กดไอคอน <b>แชร์ (Share)</b> มุมขวาบนของ Safari → เลือก <b>Open in GoodNotes</b> หรือ <b>Notability</b> เพื่อไฮไลต์และจดเพิ่มได้เลยครับ
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                    🔓 ปลดล็อกไฟล์ PDF ครบ {initialConfig.pagesCount} หน้า (รับไฟล์ทันทีใน 3 วิ)
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    ขายแยกอิสระ (ไม่ต้องสมัคร PRO ก็ซื้อได้) • ผูกสิทธิ์กับบัญชีตลอดชีพ
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-2xl font-extrabold text-[#0F172A]">
                    {activePrice} ฿
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700">
                    {isPro
                      ? "👑 สิทธิ์สมาชิก PRO ลดจาก 49 ฿"
                      : `สมาชิก PRO ลดเหลือ ${initialConfig.proPriceThb} ฿`}
                  </div>
                </div>
              </div>

              {!authenticated ? (
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-5 text-center space-y-3">
                  <div className="text-sm font-extrabold text-[#0F172A]">
                    ขั้นตอนที่ 1: เข้าสู่ระบบก่อนเพื่อผูกสิทธิ์ดาวน์โหลดตลอดชีพ
                  </div>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    ล็อกอิน 1 คลิกด้วย Google หรือ LINE เพื่อให้คุณกลับมาดาวน์โหลดไฟล์ PDF ซ้ำได้ตลอดชีพทั้งบนมือถือ iPad และคอมพิวเตอร์
                  </p>
                  <Link
                    href={`/login?next=/arenas/${initialConfig.slug}/shortnote`}
                    className="w-full sm:w-auto min-h-[48px] px-6 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    🔐 เข้าสู่ระบบด้วย Google / LINE (1 คลิก)
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  {/* Step 1: PromptPay QR */}
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAF8F5] p-4 text-center space-y-3">
                    <div className="text-xs font-extrabold text-[#0F172A]">
                      1. สแกน ThaiQR พร้อมเพย์ ยอด{" "}
                      <span style={{ color: initialConfig.accentColor }} className="text-base">
                        {activePrice} บาท
                      </span>
                    </div>
                    <img
                      src={`https://promptpay.io/${promptPayNumber}/${activePrice}.png`}
                      alt="ThaiQR PromptPay"
                      className="w-44 h-44 mx-auto rounded-2xl bg-white p-2 border border-[#CBD5E1] shadow-xs"
                    />
                    <div className="text-[11px] text-[#475569] leading-relaxed">
                      ชื่อบัญชี: <b>นายจิรวัฒน์ เดชเส้ง</b> (PromptPay {promptPayNumber})
                      <br />
                      บัญชีที่ผูกสิทธิ์: <b>{status?.userEmail || status?.displayName}</b>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPromptPay}
                      className="min-h-[38px] px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-[#CBD5E1] text-xs font-bold text-[#334155] transition-colors"
                    >
                      📋 คัดลอกเบอร์พร้อมเพย์ {promptPayNumber}
                    </button>
                  </div>

                  {/* Step 2: Upload Slip */}
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3.5">
                    <div className="text-xs font-extrabold text-[#0F172A]">
                      2. แนบสลิปโอนเงิน → ระบบตรวจอัตโนมัติใน 3 วินาที
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSlipSelect}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-[120px] rounded-2xl border-2 border-dashed border-[#CBD5E1] hover:border-[#94A3B8] bg-[#FAF8F5] p-4 flex flex-col items-center justify-center gap-2 transition-colors"
                    >
                      {slipPreviewUrl ? (
                        <img
                          src={slipPreviewUrl}
                          alt="ตัวอย่างสลิปที่เลือก"
                          className="max-h-40 rounded-xl border border-[#CBD5E1] object-contain"
                        />
                      ) : (
                        <>
                          <span className="text-2xl" aria-hidden="true">
                            🧾
                          </span>
                          <span className="text-xs font-bold text-[#334155]">
                            แตะเพื่อเลือกรูปสลิปโอนเงิน (JPG / PNG)
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            ยอดโอนต้องตรง {activePrice} บาท
                          </span>
                        </>
                      )}
                    </button>

                    {verifyError && (
                      <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 leading-relaxed">
                        ⚠️ {verifyError}
                      </div>
                    )}

                    {verifySuccess && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs font-bold text-emerald-800 leading-relaxed">
                        {verifySuccess}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!slipFile || verifying}
                      onClick={handleVerifySlip}
                      style={{
                        backgroundColor:
                          !slipFile || verifying ? "#94A3B8" : initialConfig.accentColor,
                      }}
                      className="w-full min-h-[48px] rounded-2xl text-white font-extrabold text-sm shadow-sm transition-opacity disabled:cursor-not-allowed"
                    >
                      {verifying
                        ? "⏳ กำลังตรวจสอบสลิปกับธนาคาร..."
                        : `⚡ ตรวจสลิปและปลดล็อก PDF ทันที (${activePrice} ฿)`}
                    </button>

                    <div className="text-[11px] text-center text-[#64748B]">
                      ติดปัญหาการโอน/ตรวจสลิป? ทัก{" "}
                      <a
                        href="https://line.me/R/ti/p/%40deu6776s"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#0F172A] underline"
                      >
                        LINE @deu6776s
                      </a>{" "}
                      ครูอ้นดูแลให้ครับ
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Fullscreen Zoom Lightbox (Free Preview Pages Only) */}
      {zoomOpen && activePage.isFreePreview && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm p-3 sm:p-6 flex flex-col items-center justify-center"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-2 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 backdrop-blur-sm px-3 py-2 border-b border-[#E2E8F0] rounded-t-xl">
              <span className="text-xs font-extrabold text-[#0F172A]">
                ตัวอย่างหน้า {activePage.pageNum} / {initialConfig.pagesCount} (ดูฟรี)
              </span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="min-h-[36px] px-3 rounded-xl bg-[#0F172A] text-white text-xs font-bold"
              >
                ✕ ปิด
              </button>
            </div>
            <img
              src={activePage.imgSrc}
              alt="ขยายตัวอย่างชีตสรุปลายมือ"
              className="w-full h-auto block rounded-b-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
