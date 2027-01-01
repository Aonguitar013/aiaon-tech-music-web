"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  ExternalLink,
  Maximize2,
  Minimize2,
  MessageCircle,
  Play,
  Sparkles,
  RotateCcw,
} from "lucide-react";

export function VirtualMallClient() {
  const [entered, setEntered] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        if (!entered) setEntered(true);
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback for browsers (e.g., iOS Safari) without Fullscreen API on div
      if (!entered) setEntered(true);
    }
  }, [entered]);

  return (
    <section className="w-full">
      {/* Slim Flagship Top Control Bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link
              href="/systems"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>กลับหน้าร้าน 2D</span>
            </Link>
            <div className="hidden items-center gap-1.5 text-xs font-semibold text-slate-900 sm:flex dark:text-white">
              <Box className="h-4 w-4 text-blue-600" />
              <span>AiAon 3D Virtual Flagship Mall</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                4 โซน • 94 รายการ
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {entered && (
              <button
                type="button"
                onClick={() => {
                  setEntered(false);
                  setIframeLoaded(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                title="พักโหมด 3D เพื่อประหยัดแบตเตอรี่"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">พักโหมด 3D</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>ย่อจอ</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>เต็มจอ</span>
                </>
              )}
            </button>

            <a
              href="https://line.me/R/ti/p/@deu6776s"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#06C755] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>LINE OA @deu6776s</span>
            </a>
          </div>
        </div>
      </div>

      {/* Interactive 3D Mall Stage (Click-to-Enter Lazy WebGL) */}
      <div className="mx-auto max-w-7xl px-4 pt-5 pb-6 sm:px-6">
        <div
          ref={stageRef}
          className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F5] shadow-xl dark:border-slate-800 ${
            isFullscreen ? "h-screen w-screen rounded-none border-none" : "h-[72vh] min-h-[480px] max-h-[820px] w-full"
          }`}
        >
          {!entered ? (
            /* Zero-JS-Weight Click-to-Enter Preview for Peak LCP & Mobile Battery */
            <div className="relative flex h-full w-full items-center justify-center">
              <img
                src="/mall/og-mall-3d.png"
                alt="ภาพรวมห้าง 3 มิติ AiAon Virtual Flagship Mall ครบ 4 เสาหลัก"
                fetchPriority="high"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25" />

              <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-6 text-center text-white">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AiAon 3D Virtual Flagship Mall • Interactive WebGL</span>
                </span>

                <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  เดินชมห้างดิจิทัล 3 มิติ ครบ 4 เสาหลัก
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                  หมุนมุมมอง 360° วาร์ปดูสินค้าจริงกว่า 94 รายการ ทั้งระบบโรงเรียน GAS, สนามซ้อมสอบ 11 สนาม, คลัง E-Book ว.PA และสื่อปฐมวัย Edu-Verse แล้วคลิกสั่งซื้อได้ทันที
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEntered(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.99] sm:text-base"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>เข้าเดินชมห้าง 3 มิติ (โหลดทันที)</span>
                  </button>

                  <a
                    href="/mall/viewer.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>เปิดแท็บเต็มจอแยก</span>
                  </a>
                </div>

                <p className="mt-4 text-[11px] text-slate-300">
                  รองรับทั้งคอมพิวเตอร์ (เมาส์ + WASD) และมือถือ (แตะ / ลาก / จีบนิ้วซูม) • โหลดเอนจิน 3D เฉพาะเมื่อกดเข้าชม
                </p>
              </div>
            </div>
          ) : (
            <div className="relative h-full w-full bg-[#FAF8F5]">
              {!iframeLoaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#FAF8F5] text-slate-700">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                  <p className="text-sm font-medium">กำลังเปิดประตูห้าง 3 มิติ AiAon Flagship Mall...</p>
                </div>
              )}
              <iframe
                src="/mall/viewer.html"
                title="AiAon 3D Virtual Flagship Mall"
                onLoad={() => setIframeLoaded(true)}
                className="h-full w-full border-0"
                allow="fullscreen"
                loading="lazy"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
