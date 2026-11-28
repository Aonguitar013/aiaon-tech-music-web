"use client";

import React, { useState } from "react";
import {
  Wand2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export interface TeacherProfileContext {
  subject: string;
  grade: string;
  rank: string;
  school: string;
}

export const EMPTY_TEACHER_CONTEXT: TeacherProfileContext = {
  subject: "",
  grade: "",
  rank: "",
  school: "",
};

export const YORWOR_PRESET_CONTEXT: TeacherProfileContext = {
  subject: "ศ23102 ดนตรีสากล 3",
  grade: "มัธยมศึกษาปีที่ 3",
  rank: "ชำนาญการพิเศษ (ค.ศ.3)",
  school: "โรงเรียนหาดใหญ่วิทยาลัย",
};

/**
 * Replaces generic [ระบุ...] slots in any of the 100 prompts with the teacher's own live context.
 * Returns the transformed string (used both for Copy-to-Clipboard and Live Preview).
 * When `wrapWithMarker` is true, wraps replaced values with `{{INJ:...}}` so PromptCard can highlight them in Emerald!
 */
export function applyTeacherContextToPrompt(
  rawPrompt: string,
  ctx: TeacherProfileContext,
  wrapWithMarker = false
): string {
  const hasAny =
    ctx.subject.trim() ||
    ctx.grade.trim() ||
    ctx.rank.trim() ||
    ctx.school.trim();
  if (!hasAny) return rawPrompt;

  const fmt = (val: string) => (wrapWithMarker ? `{{INJ:${val.trim()}}}` : val.trim());
  let out = rawPrompt;

  if (ctx.subject.trim()) {
    // Match "- รายวิชา: [...]" or "- วิชา: [...]" or "ในรายวิชา [...]" or "ห้องเรียนวิชา [...]"
    out = out.replace(
      /((?:รายวิชา|วิชา)\s*:\s*)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.subject)}`
    );
    out = out.replace(
      /((?:ในรายวิชา|สำหรับวิชา|ห้องเรียนวิชา)\s+)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.subject)}`
    );
  }

  if (ctx.grade.trim()) {
    // Match "ระดับชั้น: [...]" or "ชั้น: [...]" or "นักเรียนชั้น [...]" or "สำหรับนักเรียน [...]" or "เด็กวัย [...]"
    out = out.replace(
      /((?:ระดับชั้น|ชั้น)\s*:\s*)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.grade)}`
    );
    out = out.replace(
      /((?:นักเรียนชั้น|สำหรับนักเรียน|กลุ่มคนฟัง:\s*นักเรียน|เด็กวัย)\s*)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.grade)}`
    );
  }

  if (ctx.rank.trim()) {
    out = out.replace(
      /((?:ระดับวิทยฐานะเป้าหมาย|วิทยฐานะที่ต้องการขอ|วิทยฐานะเป้าหมาย|ระดับวิทยฐานะ)\s*:\s*)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.rank)}`
    );
  }

  if (ctx.school.trim()) {
    out = out.replace(
      /((?:ส่วนราชการ|จาก:\s*โรงเรียน|ผู้อำนวยการโรงเรียน|คำสั่งโรงเรียน|โรงเรียน)\s*:?\s*)\[[^\]\n]+\]/g,
      `$1${fmt(ctx.school)}`
    );
  }

  return out;
}

interface TeacherContextBarProps {
  context: TeacherProfileContext;
  onChange: (next: TeacherProfileContext) => void;
  onToast: (msg: string) => void;
}

export function TeacherContextBar({
  context,
  onChange,
  onToast,
}: TeacherContextBarProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const activeCount = [
    context.subject,
    context.grade,
    context.rank,
    context.school,
  ].filter((v) => v.trim().length > 0).length;

  const handleApplyPreset = () => {
    onChange(YORWOR_PRESET_CONTEXT);
    onToast("✨ เติมข้อมูลตัวอย่าง (ครูอ้น ญ.ว.) ลงในทั้ง 100 คำสั่งอัตโนมัติแล้ว!");
  };

  const handleReset = () => {
    onChange(EMPTY_TEACHER_CONTEXT);
    onToast("รีเซ็ตช่องข้อมูลประจำตัวครูเรียบร้อยแล้ว");
  };

  return (
    <section
      className="pb-no-print rounded-3xl border-2 p-4 sm:p-6 mb-6 transition-all"
      style={{
        backgroundColor: "var(--pb-card)",
        borderColor: activeCount > 0 ? "#10B981" : "var(--pb-teal-border)",
        boxShadow: "var(--pb-shadow)",
      }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor:
                activeCount > 0 ? "rgba(16,185,129,0.15)" : "var(--pb-teal-soft)",
              color: activeCount > 0 ? "#059669" : "var(--pb-teal)",
            }}
          >
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="font-prompt text-sm sm:text-base font-extrabold"
                style={{ color: "var(--pb-heading)" }}
              >
                ตั้งค่าข้อมูลคุณครู 1 ครั้ง ➔ แทนค่าลงในทั้ง 100 คำสั่งอัตโนมัติ!
              </h2>
              {activeCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-prompt font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  ซิงค์สด {activeCount}/4 ช่องแล้ว
                </span>
              )}
            </div>
            <p
              className="font-prompt text-xs m-0"
              style={{ color: "var(--pb-muted)" }}
            >
              พิมพ์วิชาและระดับชั้นของคุณครูด้านล่าง ระบบจะสลับคำในกรอบคำสั่งทั้งเล่มให้พร้อมกด Copy ไปรันได้ทันทีไม่ต้องแก้ซ้ำ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleApplyPreset}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-prompt font-bold border transition cursor-pointer"
            style={{
              backgroundColor: "var(--pb-amber-soft)",
              borderColor: "var(--pb-amber-border)",
              color: "var(--pb-amber)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ลองเติมตัวอย่าง</span>
          </button>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-prompt font-semibold border transition cursor-pointer"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-muted)",
              }}
              title="ล้างค่าที่กรอกไว้"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ล้างค่า</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="p-1.5 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-heading)",
            }}
            aria-label="ย่อหรือขยายแถบตั้งค่า"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* 4 Input Slots */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" style={{ borderColor: "var(--pb-border)" }}>
          <div>
            <label className="block font-prompt text-[11px] font-bold mb-1" style={{ color: "var(--pb-muted)" }}>
              1. รายวิชา / รหัสวิชาที่สอน
            </label>
            <input
              type="text"
              value={context.subject}
              onChange={(e) => onChange({ ...context, subject: e.target.value })}
              placeholder="เช่น ค23101 คณิตศาสตร์ / ดนตรีสากล"
              className="w-full px-3 py-2 rounded-xl border font-prompt text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
            />
          </div>

          <div>
            <label className="block font-prompt text-[11px] font-bold mb-1" style={{ color: "var(--pb-muted)" }}>
              2. ระดับชั้นเรียน
            </label>
            <input
              type="text"
              value={context.grade}
              onChange={(e) => onChange({ ...context, grade: e.target.value })}
              placeholder="เช่น มัธยมศึกษาปีที่ 3 / ป.5"
              className="w-full px-3 py-2 rounded-xl border font-prompt text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
            />
          </div>

          <div>
            <label className="block font-prompt text-[11px] font-bold mb-1" style={{ color: "var(--pb-muted)" }}>
              3. วิทยฐานะเป้าหมาย (ว.PA)
            </label>
            <input
              type="text"
              value={context.rank}
              onChange={(e) => onChange({ ...context, rank: e.target.value })}
              placeholder="เช่น ชำนาญการพิเศษ (ค.ศ.3)"
              className="w-full px-3 py-2 rounded-xl border font-prompt text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
            />
          </div>

          <div>
            <label className="block font-prompt text-[11px] font-bold mb-1" style={{ color: "var(--pb-muted)" }}>
              4. ชื่อสถานศึกษา / โรงเรียน
            </label>
            <input
              type="text"
              value={context.school}
              onChange={(e) => onChange({ ...context, school: e.target.value })}
              placeholder="เช่น โรงเรียนหาดใหญ่วิทยาลัย"
              className="w-full px-3 py-2 rounded-xl border font-prompt text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
                color: "var(--pb-heading)",
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
