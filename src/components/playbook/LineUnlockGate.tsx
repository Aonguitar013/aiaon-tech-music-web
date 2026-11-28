"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { RiLineLine } from "react-icons/ri";
import {
  X,
  Sparkles,
  Unlock,
  CheckCircle2,
  Printer,
  KeyRound,
} from "lucide-react";
import { getLineOrderUrl, LINE_ADD_FRIEND_URL } from "@/lib/line";
import { PLAYBOOK_META } from "@/data/playbook/ai-teacher-playbook-data";

const PLAYBOOK_LINE_PREFILL =
  'สวัสดีครับครูอ้น ขอรับรหัสปลดล็อกคู่มือครู "THE AI TEACHER PLAYBOOK (100 Prompts)" ฟรี 0 บาทครับ 📘🙏';

export function InlineLineUnlockBanner({
  onOpenModal,
}: {
  onOpenModal: () => void;
}) {
  return (
    <div
      className="pb-no-print rounded-3xl border-2 p-5 sm:p-7 my-8 relative overflow-hidden"
      style={{
        backgroundColor: "var(--pb-card)",
        borderColor: "#F59E0B",
        boxShadow: "var(--pb-shadow)",
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-8 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-xs font-prompt font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>FREE VIP ACCESS • ปลดล็อกฟรี 100% ไม่มีค่าใช้จ่าย</span>
          </span>

          <h3
            className="font-prompt text-lg sm:text-2xl font-extrabold leading-snug"
            style={{ color: "var(--pb-heading)" }}
          >
            อ่านต่อครบทั้ง 100 คำสั่งลับ + ปลดล็อกปุ่ม “เซฟ PDF (A4)” ลง iPad!
          </h3>

          <p className="pb-prose-text text-sm sm:text-base m-0" style={{ color: "var(--pb-muted)" }}>
            คุณครูกำลังอยู่ในโหมดทดลองอ่าน (เปิดฟรีบทที่ 1 ครบ 5 ข้อ + ตัวอย่างเด่นบทที่ 2–5) เพียงกดเชื่อม{" "}
            <strong className="text-[#06C755]">LINE OA {PLAYBOOK_META.lineOaId}</strong>{" "}
            ระบบอัตโนมัติจะส่งลิงก์วิเศษปลดล็อกทั้ง 100 ข้อพร้อมของแถมทั้ง 5 บทให้ใน <strong>1 วินาที</strong> ครับ!
          </p>

          <div className="flex flex-wrap gap-3 pt-1 text-xs font-prompt font-semibold" style={{ color: "var(--pb-body)" }}>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ก๊อปปี้ครบ 100 คำสั่งในคลิกเดียว
            </span>
            <span className="inline-flex items-center gap-1">
              <Printer className="w-4 h-4 text-[#0E7490]" />
              พิมพ์ / เซฟ PDF A4 คมกริบ 64 หน้า
            </span>
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenModal}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer active:scale-95"
          >
            <RiLineLine className="w-5 h-5" />
            <span>รับรหัสปลดล็อกฟรีทันที (0฿)</span>
          </button>
          <button
            type="button"
            onClick={onOpenModal}
            className="w-full py-2.5 px-4 rounded-xl border font-prompt text-xs font-bold transition cursor-pointer"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-heading)",
            }}
          >
            มีรหัสปลดล็อกอยู่แล้ว? กรอกรหัสที่นี่
          </button>
        </div>
      </div>
    </div>
  );
}

export function LineUnlockModal({
  isOpen,
  onClose,
  onUnlockSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onUnlockSuccess: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const lineUrl = getLineOrderUrl(PLAYBOOK_LINE_PREFILL);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError("กรุณากรอกรหัสปลดล็อกที่ได้รับจาก LINE OA @deu6776s");
      return;
    }
    if (!PLAYBOOK_META.unlockCodes.includes(cleaned)) {
      setError("รหัสไม่ถูกต้อง กรุณากดปุ่มทัก LINE @deu6776s ด้านบน ระบบจะตอบกลับรหัสให้ใน 1 วินาทีครับ");
      return;
    }
    setError("");
    onUnlockSuccess();
    onClose();
  };

  return (
    <div
      className="pb-no-print fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs" />

      <div
        className="relative z-10 w-full max-w-md rounded-3xl border bg-[#FFFDF7] text-[#0F172A] border-[#E2E8F0] p-6 sm:p-7 shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2.5 mb-5">
          <div className="flex items-center justify-center gap-3 mb-1">
            <img
              src="/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg"
              alt="AiAon Tech"
              className="h-7 w-auto object-contain"
            />
            <span className="text-slate-300 font-light">×</span>
            <div className="w-9 h-9 rounded-xl bg-[#06C755] text-white flex items-center justify-center shadow-2xs">
              <RiLineLine className="w-5 h-5" />
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-prompt font-bold">
            <Sparkles className="w-3 h-3" />
            ปลดล็อกฟรี 0 บาท • ตอบกลับอัตโนมัติใน 1 วินาที
          </span>
          <h3 className="font-prompt text-xl font-extrabold text-[#0F172A]">
            ปลดล็อกครบ 100 คำสั่ง + เซฟ PDF A4
          </h3>
          <p className="font-prompt text-xs text-[#475569] leading-relaxed">
            กดทักหรือสแกน QR เข้า <strong>LINE OA {PLAYBOOK_META.lineOaId}</strong> บอทครูอ้นจะส่ง{" "}
            <strong>ลิงก์ปลดล็อกคลิกเดียว</strong> และรหัสผ่านให้ทันที พร้อมรับอัปเดตสคริปต์ครูฟรีทุกสัปดาห์ครับ!
          </p>
        </div>

        {/* Step 1: 1-Click LINE OA Button */}
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 px-5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition hover:scale-[1.01] mb-4"
        >
          <RiLineLine className="w-5 h-5 shrink-0" />
          <span>1. กดทัก LINE รับลิงก์/รหัสปลดล็อก ({PLAYBOOK_META.lineOaId})</span>
        </a>

        {/* Compact QR for Desktop Readers */}
        <div className="hidden sm:flex items-center gap-3.5 rounded-2xl bg-white border border-[#E2E8F0] p-3 mb-5">
          <div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0">
            <QRCodeSVG value={LINE_ADD_FRIEND_URL} size={84} level="M" />
          </div>
          <div className="text-left text-xs font-prompt">
            <div className="font-extrabold text-[#0F172A]">
              เปิดอ่านบนคอมพิวเตอร์?
            </div>
            <p className="text-[#475569] text-[11px] mt-0.5 leading-relaxed">
              ใช้กล้องมือถือสแกน QR แล้วพิมพ์คำว่า <strong>“คู่มือครู”</strong> เพื่อนำรหัสมากรอกด้านล่างได้เลยครับ
            </p>
          </div>
        </div>

        {/* Step 2: Enter Passcode */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block font-prompt text-xs font-bold text-[#1E293B] mb-1.5">
              2. กรอกรหัสปลดล็อกที่ได้รับจาก LINE OA
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError("");
                }}
                placeholder="กรอกรหัสปลดล็อก เช่น AIAON..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] focus:border-[#0E7490] focus:outline-none font-prompt text-sm text-[#0F172A]"
              />
            </div>
            {error && (
              <p className="mt-1.5 text-xs font-prompt font-semibold text-rose-600">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-prompt font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Unlock className="w-4 h-4 text-[#F59E0B]" />
            <span>ยืนยันรหัส &amp; เปิดอ่านครบ 100 คำสั่งทันที</span>
          </button>
        </form>
      </div>
    </div>
  );
}
