"use client";

import React, { useEffect } from "react";
import {
  X,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Clock,
  Cat,
  Zap,
} from "lucide-react";
import type { ExamArenaItem } from "@/data/examArenasCatalog";

interface ArenaQuickPreviewModalProps {
  arena: ExamArenaItem | null;
  onClose: () => void;
}

export function ArenaQuickPreviewModal({
  arena,
  onClose,
}: ArenaQuickPreviewModalProps) {
  useEffect(() => {
    if (!arena) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [arena, onClose]);

  if (!arena) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="arena-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_24px_60px_rgba(15,23,42,0.18)] text-[#1E293B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div
          className="h-2 w-full rounded-t-3xl"
          style={{
            background: `linear-gradient(90deg, ${arena.accentHex}, ${arena.secondaryHex})`,
          }}
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างรายละเอียด"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/95 hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] shadow-xs transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Header with Mascot + Title */}
          <div className="flex items-start gap-4 pr-10">
            <div
              className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 bg-[#FAF8F5]"
              style={{ borderColor: arena.accentHex }}
            >
              <img
                src={arena.mascotImage}
                alt={`มาสคอต ${arena.mascotName} ประจำสนาม ${arena.name}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                  style={{
                    backgroundColor: arena.softBgHex,
                    borderColor: arena.softBorderHex,
                    color: arena.accentHex,
                  }}
                >
                  {arena.categoryLabel}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                  {arena.statusBadge}
                </span>
              </div>
              <h3
                id="arena-modal-title"
                className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-tight"
              >
                {arena.name}{" "}
                <span className="text-sm font-medium text-[#475569] font-mono">
                  {arena.slugPath}
                </span>
              </h3>
              <p className="text-sm text-[#475569]">{arena.fullTitle}</p>
            </div>
          </div>

          {/* OG Preview Banner */}
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
            <img
              src={arena.ogImage}
              alt={`ตัวอย่างหน้าสนามซ้อมสอบ ${arena.name}`}
              loading="lazy"
              className="w-full h-auto aspect-[1200/630] object-cover"
            />
          </div>

          {/* Specs Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div className="text-xs font-semibold text-[#475569] mb-1">
                คลังข้อสอบ 4 มิติ
              </div>
              <div className="text-base font-bold text-[#0F172A] tabular-nums">
                {arena.questionCount.toLocaleString("th-TH")} ข้อ
              </div>
              <div className="text-xs text-[#475569] mt-0.5">
                {arena.questionBreakdown}
              </div>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div className="text-xs font-semibold text-[#475569] mb-1 flex items-center gap-1.5">
                <Cat className="w-3.5 h-3.5" style={{ color: arena.accentHex }} />
                ติวเตอร์แมว AI ประจำสนาม
              </div>
              <div className="text-base font-bold text-[#0F172A]">
                {arena.mascotName} AI
              </div>
              <div className="text-xs text-[#475569] mt-0.5">
                {arena.mascotRole}
              </div>
            </div>
          </div>

          {/* Killer Features */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97706]" />
              จุดเด่นเฉพาะสนาม {arena.name}
            </h4>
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
            <p className="text-xs text-[#475569] bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
              <strong className="text-[#0F172A]">เกณฑ์ตรวจผ่านจริง:</strong>{" "}
              {arena.passCriteria}
            </p>
          </div>

          {/* PRO Pricing Tiers */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#2563EB]" />
                แพ็กเกจ PRO (ซ้อมไม่อั้น + OMR 2B + ถามแมว AI)
              </h4>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                ทดลองฟรี 15 ข้อ/วัน ก่อนโอน
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                <div className="text-xs font-medium text-[#475569] flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> 30 วัน
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold text-[#0F172A] tabular-nums">
                  {arena.pricing.days30}฿
                </div>
                <div className="text-xs text-[#475569]">เร่งด่วนก่อนสอบ</div>
              </div>

              <div
                className="rounded-2xl border-2 p-3 text-center relative"
                style={{
                  borderColor: arena.accentHex,
                  backgroundColor: arena.softBgHex,
                }}
              >
                <span
                  className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold text-white mb-1"
                  style={{ backgroundColor: arena.accentHex }}
                >
                  ยอดนิยม
                </span>
                <div className="text-xs font-semibold text-[#0F172A]">90 วัน</div>
                <div
                  className="mt-0.5 text-lg sm:text-xl font-bold tabular-nums"
                  style={{ color: arena.accentHex }}
                >
                  {arena.pricing.days90}฿
                </div>
                <div className="text-xs text-[#475569]">คุ้มสุดสายเตรียมตัว</div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                <div className="text-xs font-medium text-[#475569] flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> 365 วัน
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold text-[#0F172A] tabular-nums">
                  {arena.pricing.days365}฿
                </div>
                <div className="text-xs text-[#475569]">ซ้อมยาวทั้งปี</div>
              </div>
            </div>

            {arena.pricing.note && (
              <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-3.5 py-2 text-xs font-semibold text-[#78350F]">
                💡 {arena.pricing.note}
              </div>
            )}
          </div>

          {/* Trust & Action Footer */}
          <div className="pt-2 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#475569]">
              <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0" />
              <span>ตรวจสลิป PromptPay ออโต้ 5 ชั้น ปลดล็อกใน 3 วิ</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
              <a
                href={arena.slugPath}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl text-white text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
                style={{ backgroundColor: arena.accentHex }}
              >
                <span>เข้าซ้อม {arena.name} ฟรีทันที</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
