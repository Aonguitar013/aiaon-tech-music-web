"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  X,
  Sun,
  Moon,
  Printer,
  Lock,
  Unlock,
} from "lucide-react";

export type ReaderThemeMode = "light" | "dark";
export type ReaderFontScale = "sm" | "md" | "lg";

interface ReaderHeaderProps {
  themeMode: ReaderThemeMode;
  onToggleTheme: () => void;
  fontScale: ReaderFontScale;
  onChangeFontScale: (scale: ReaderFontScale) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  progressPercent: number;
  isUnlocked: boolean;
  onOpenUnlockModal: () => void;
  onTriggerPrint: () => void;
  totalMatchedPrompts: number;
}

export function ReaderHeader({
  themeMode,
  onToggleTheme,
  fontScale,
  onChangeFontScale,
  searchQuery,
  onSearchChange,
  progressPercent,
  isUnlocked,
  onOpenUnlockModal,
  onTriggerPrint,
  totalMatchedPrompts,
}: ReaderHeaderProps) {
  const isDark = themeMode === "dark";

  return (
    <div
      className="pb-no-print sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(250, 248, 245, 0.94)",
        borderColor: "var(--pb-border)",
      }}
    >
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-2.5">
        {/* Top Row: Back + Book Identity + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Back Link + Badge */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/freebies"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-prompt font-semibold border transition hover:-translate-y-0.5 shrink-0"
              style={{
                backgroundColor: "var(--pb-card)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">คลังแจกฟรี</span>
            </Link>

            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl border p-1 shrink-0"
                style={{
                  backgroundColor: "var(--pb-card)",
                  borderColor: "var(--pb-border)",
                }}
              >
                <img
                  src={
                    isDark
                      ? "/brand/svg/aiaon-tech_mark_icon_fullcolor-on-dark.svg"
                      : "/brand/svg/aiaon-tech_mark_icon_fullcolor-on-light.svg"
                  }
                  alt="AiAon Tech Mark"
                  className="w-full h-full object-contain"
                />
              </span>
              <div className="min-w-0">
                <div
                  className="font-prompt text-xs sm:text-sm font-extrabold truncate"
                  style={{ color: "var(--pb-heading)" }}
                >
                  THE AI TEACHER PLAYBOOK
                </div>
                <div
                  className="text-[10px] sm:text-[11px] font-prompt truncate"
                  style={{ color: "var(--pb-muted)" }}
                >
                  อ่านแล้ว {Math.round(progressPercent)}% • พบ {totalMatchedPrompts}/100 คำสั่ง
                </div>
              </div>
            </div>
          </div>

          {/* Right: Unlock Pill + Font Scale + Theme + Print PDF */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {/* Unlock Status Badge */}
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-prompt font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <Unlock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ปลดล็อกครบ 100 ข้อ</span>
                <span className="sm:hidden">100/100</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenUnlockModal}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-prompt font-extrabold bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] transition cursor-pointer shadow-2xs"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>ปลดล็อกฟรี 100 ข้อ</span>
              </button>
            )}

            {/* Font Size Switcher (A- / A / A+) */}
            <div
              className="inline-flex items-center rounded-xl border p-0.5"
              style={{
                backgroundColor: "var(--pb-card)",
                borderColor: "var(--pb-border)",
              }}
              role="group"
              aria-label="ปรับขนาดตัวอักษร"
            >
              {(
                [
                  { id: "sm", label: "A-" },
                  { id: "md", label: "A" },
                  { id: "lg", label: "A+" },
                ] as { id: ReaderFontScale; label: string }[]
              ).map((item) => {
                const active = fontScale === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeFontScale(item.id)}
                    className={`px-2 py-1 rounded-lg text-xs font-prompt font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#0E7490] text-white"
                        : "hover:opacity-80"
                    }`}
                    style={!active ? { color: "var(--pb-muted)" } : undefined}
                    title={`ขนาดตัวอักษร ${item.label}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Light / Dark Reader Switcher */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-prompt font-bold transition cursor-pointer"
              style={{
                backgroundColor: "var(--pb-card)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
              title={isDark ? "สลับเป็นโหมดกระดาษถนอมสายตา" : "สลับเป็นโหมดอ่านกลางคืน"}
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">โหมดสว่าง</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0E7490]" />
                  <span className="hidden md:inline">โหมดมืด</span>
                </>
              )}
            </button>

            {/* Hybrid Delivery: Print / Save A4 PDF */}
            <button
              type="button"
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white border border-slate-700 text-xs font-prompt font-bold transition cursor-pointer shadow-2xs"
              title="พิมพ์หรือบันทึกเป็นไฟล์ PDF ขนาด A4 สำหรับอ่านบน iPad / GoodNotes"
            >
              <Printer className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span className="hidden sm:inline">เซฟ PDF (A4)</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>
        </div>

        {/* Second Row: Real-time Prompt Search Bar */}
        <div className="relative w-full">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--pb-muted)" }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาคำสั่ง AI แบบ Real-time (เช่น ประเด็นท้าทาย, 5E, ข้อสอบ, รูบริก, บันทึกข้อความ, PLC, Telegram)..."
            className="w-full pl-9 pr-9 py-2 rounded-xl border text-xs sm:text-sm font-prompt focus:outline-none focus:ring-2 focus:ring-[#0E7490] transition"
            style={{
              backgroundColor: "var(--pb-card)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-heading)",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200/50 cursor-pointer"
              aria-label="ล้างคำค้นหา"
            >
              <X className="w-3.5 h-3.5" style={{ color: "var(--pb-muted)" }} />
            </button>
          )}
        </div>
      </div>

      {/* Reading Progress Bar */}
      <div
        className="w-full h-[3px] overflow-hidden"
        style={{ backgroundColor: "var(--pb-border)" }}
      >
        <div
          className="h-full bg-linear-to-r from-[#0E7490] via-[#0D9488] to-[#F59E0B] transition-all duration-150"
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>
    </div>
  );
}
