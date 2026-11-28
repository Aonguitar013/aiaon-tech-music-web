"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  Lock,
  Sparkles,
  Target,
  ExternalLink,
  Star,
  Share2,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { PlaybookPrompt } from "@/data/playbook/ai-teacher-playbook-data";
import { SAMPLE_OUTPUTS } from "@/data/playbook/sample-outputs";
import {
  applyTeacherContextToPrompt,
  type TeacherProfileContext,
} from "./TeacherContextBar";

interface PromptCardProps {
  prompt: PlaybookPrompt;
  teacherContext: TeacherProfileContext;
  isBookmarked: boolean;
  onToggleBookmark: (code: string) => void;
  onMarkLastRead: (prompt: PlaybookPrompt) => void;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
  onCopiedToast: (label: string) => void;
}

function stripInstructionHeader(raw: string): string {
  return raw
    .replace(/^\[คัดลอกข้อความด้านล่างนี้[^\n]*\]:\s*/i, "")
    .trim();
}

/**
 * Highlights both:
 * 1) `{{INJ:...}}` auto-injected teacher profile values in Emerald
 * 2) Remaining `[ระบุ...]` editable slots in Warm Amber
 */
function renderHighlightedPromptText(textWithMarkers: string): React.ReactNode[] {
  const tokens = textWithMarkers.split(/(\{\{INJ:[^}]+\}\}|\[[^\]\n]{2,120}\])/g);
  return tokens.map((part, idx) => {
    if (part.startsWith("{{INJ:") && part.endsWith("}}")) {
      const cleanVal = part.slice(6, -2);
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 rounded-md font-bold bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/35"
          title="แทนค่าอัตโนมัติจากแถบข้อมูลประจำตัวคุณครู"
        >
          {cleanVal}
        </span>
      );
    }
    if (part.startsWith("[") && part.endsWith("]")) {
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 rounded-md font-semibold"
          style={{
            backgroundColor: "var(--pb-var-bg)",
            color: "var(--pb-var-fg)",
          }}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function PromptCard({
  prompt,
  teacherContext,
  isBookmarked,
  onToggleBookmark,
  onMarkLastRead,
  isUnlocked,
  onRequestUnlock,
  onCopiedToast,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [showSampleOutput, setShowSampleOutput] = useState(false);

  const canRead = isUnlocked || prompt.isFreePreview;
  const sampleOutput = SAMPLE_OUTPUTS[prompt.code];

  const displayWithMarkers = applyTeacherContextToPrompt(
    prompt.promptText,
    teacherContext,
    true
  );

  const cleanCopyString = applyTeacherContextToPrompt(
    stripInstructionHeader(prompt.promptText),
    teacherContext,
    false
  );

  const handleCopy = async () => {
    if (!canRead) {
      onRequestUnlock();
      return;
    }
    onMarkLastRead(prompt);
    try {
      await navigator.clipboard.writeText(cleanCopyString);
      setCopied(true);
      onCopiedToast(`คัดลอก Prompt #${prompt.code} เรียบร้อย! วางใน ChatGPT/Gemini ได้เลย`);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = cleanCopyString;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      onCopiedToast(`คัดลอก Prompt #${prompt.code} เรียบร้อย!`);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const lineShareText =
    `📘 แบ่งปันคำสั่ง AI ช่วยลดงานครู ข้อ #${prompt.code}: "${prompt.title}"\n` +
    `🎯 เป้าหมาย: ${prompt.goal}\n\n` +
    `เปิดอ่านและก๊อปปี้ฟรีครบ 100 คำสั่ง (โดย ครูอ้น ญ.ว.) ได้ที่นี่ครับ 👇\n` +
    `https://www.aiaon.tech/playbook#prompt-${prompt.code}`;
  const lineShareHref = `https://line.me/R/msg/text/?${encodeURIComponent(lineShareText)}`;

  return (
    <article
      id={`prompt-${prompt.code}`}
      onClick={() => {
        if (canRead) onMarkLastRead(prompt);
      }}
      className="pb-print-avoid-break rounded-2xl border p-4 sm:p-6 transition-all duration-200 scroll-mt-32"
      style={{
        backgroundColor: "var(--pb-card)",
        borderColor: isBookmarked ? "#F59E0B" : "var(--pb-border)",
        boxShadow: "var(--pb-shadow)",
      }}
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="pb-mono-font text-xs font-bold px-2.5 py-1 rounded-lg border"
            style={{
              backgroundColor: "var(--pb-teal-soft)",
              borderColor: "var(--pb-teal-border)",
              color: "var(--pb-teal)",
            }}
          >
            PROMPT #{prompt.code}
          </span>

          <span
            className="text-[11px] font-prompt font-semibold px-2.5 py-0.5 rounded-full border"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-muted)",
            }}
          >
            {prompt.subGroupLabel}
          </span>

          {!isUnlocked && prompt.isFreePreview && (
            <span className="inline-flex items-center gap-1 text-[11px] font-prompt font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40">
              <Sparkles className="w-3 h-3" />
              ตัวอย่างเปิดอ่านฟรี
            </span>
          )}
        </div>

        {/* Action Toolbar: Bookmark + Share LINE + Copy */}
        <div className="pb-no-print flex items-center gap-1.5 flex-wrap">
          {/* Bookmark Star */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(prompt.code);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-prompt font-bold transition cursor-pointer ${
              isBookmarked
                ? "bg-amber-400/20 border-amber-400 text-amber-700 dark:text-amber-300"
                : "hover:opacity-80"
            }`}
            style={
              !isBookmarked
                ? {
                    backgroundColor: "var(--pb-subtle)",
                    borderColor: "var(--pb-border)",
                    color: "var(--pb-muted)",
                  }
                : undefined
            }
            title={isBookmarked ? "นำออกจากคำสั่งโปรด" : "บันทึกไว้ในคำสั่งโปรดที่ใช้บ่อย"}
          >
            <Star
              className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-400 text-amber-500" : ""}`}
            />
            <span className="hidden sm:inline">
              {isBookmarked ? "บันทึกแล้ว" : "เก็บไว้ใช้"}
            </span>
          </button>

          {/* 1-Click Share to Fellow Teachers on LINE */}
          <a
            href={lineShareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-prompt font-bold transition hover:border-[#06C755]"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-heading)",
            }}
            title="ส่งคำสั่งข้อนี้ให้เพื่อนครูใน LINE"
          >
            <Share2 className="w-3.5 h-3.5 text-[#06C755]" />
            <span className="hidden md:inline">แชร์เพื่อนครู</span>
          </a>

          {/* Primary Copy or Unlock Button */}
          {canRead ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-prompt text-xs font-bold transition cursor-pointer ${
                copied
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-[#0E7490] hover:bg-[#0F766E] text-white shadow-2xs active:scale-95"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>คัดลอกแล้ว!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>คัดลอกคำสั่ง</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestUnlock();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] border border-[#F59E0B]/40 font-prompt text-xs font-extrabold transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>ปลดล็อกฟรี 0฿</span>
            </button>
          )}
        </div>
      </div>

      {/* Prompt Headline */}
      <h3
        className="font-prompt text-base sm:text-lg font-extrabold leading-snug mb-3"
        style={{ color: "var(--pb-heading)" }}
      >
        {prompt.title}
      </h3>

      {/* Goal Callout Box */}
      <div
        className="rounded-xl border-l-4 px-3.5 py-2.5 mb-4 flex items-start gap-2.5"
        style={{
          backgroundColor: "var(--pb-subtle)",
          borderLeftColor: "var(--pb-teal)",
        }}
      >
        <Target
          className="w-4 h-4 shrink-0 mt-1"
          style={{ color: "var(--pb-teal)" }}
        />
        <p className="pb-prose-text text-sm sm:text-[15px] m-0" style={{ color: "var(--pb-body)" }}>
          <strong className="font-prompt font-bold" style={{ color: "var(--pb-heading)" }}>
            เป้าหมาย:{" "}
          </strong>
          {prompt.goal}
        </p>
      </div>

      {/* Prompt Code Body or Soft-Lock Preview */}
      {canRead ? (
        <div className="space-y-3">
          <div
            className="rounded-xl border p-3.5 sm:p-4 overflow-x-auto"
            style={{
              backgroundColor: "var(--pb-code-bg)",
              borderColor: "var(--pb-border)",
            }}
          >
            <pre className="pb-prompt-pre m-0" style={{ color: "var(--pb-heading)" }}>
              {renderHighlightedPromptText(displayWithMarkers)}
            </pre>
          </div>

          {/* Quick AI Launcher Strip */}
          <div className="pb-no-print flex flex-wrap items-center justify-between gap-2 text-[11px] font-prompt">
            <span style={{ color: "var(--pb-muted)" }}>
              💡 ช่อง{" "}
              <span className="px-1.5 py-0.5 rounded font-bold bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                สีเขียว
              </span>{" "}
              = แทนค่าให้อัตโนมัติแล้ว • ช่อง{" "}
              <span
                className="px-1.5 py-0.5 rounded font-semibold"
                style={{
                  backgroundColor: "var(--pb-var-bg)",
                  color: "var(--pb-var-fg)",
                }}
              >
                [สีเหลือง]
              </span>{" "}
              = ปรับตามหัวข้อที่สอน
            </span>
            <div className="flex items-center gap-3">
              <a
                href="https://chatgpt.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: "var(--pb-teal)" }}
              >
                <span>คัดลอก &amp; เปิด ChatGPT</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://gemini.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: "var(--pb-teal)" }}
              >
                <span>เปิด Gemini</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Real AI Output Preview Accordion (Available on Flagship Hero Prompts) */}
          {sampleOutput && (
            <div
              className="pb-no-print rounded-xl border overflow-hidden"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-teal-border)",
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSampleOutput((v) => !v);
                }}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left font-prompt text-xs font-extrabold cursor-pointer transition hover:opacity-90"
                style={{ color: "var(--pb-teal)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>
                    ดูตัวอย่างผลลัพธ์จริงที่ AI สร้างจากคำสั่งนี้ ({sampleOutput.badge})
                  </span>
                </span>
                {showSampleOutput ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {showSampleOutput && (
                <div
                  className="px-4 py-3.5 border-t space-y-2"
                  style={{
                    backgroundColor: "var(--pb-card)",
                    borderColor: "var(--pb-border)",
                  }}
                >
                  <p
                    className="font-prompt text-xs m-0"
                    style={{ color: "var(--pb-muted)" }}
                  >
                    ✨ {sampleOutput.summary}
                  </p>
                  <pre
                    className="pb-prompt-pre text-xs sm:text-[13.5px] p-3 rounded-xl border m-0"
                    style={{
                      backgroundColor: "var(--pb-code-bg)",
                      borderColor: "var(--pb-border)",
                      color: "var(--pb-body)",
                    }}
                  >
                    {sampleOutput.outputPreview}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={onRequestUnlock}
          className="relative rounded-xl border p-4 overflow-hidden cursor-pointer group"
          style={{
            backgroundColor: "var(--pb-code-bg)",
            borderColor: "var(--pb-border)",
          }}
        >
          <pre
            className="pb-prompt-pre m-0 select-none blur-[4px] opacity-55 line-clamp-3"
            style={{ color: "var(--pb-body)" }}
          >
            {prompt.promptText.slice(0, 210)}...
          </pre>
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-t from-black/25 via-transparent to-transparent">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white font-prompt text-xs font-bold shadow-md group-hover:scale-105 transition-transform">
              <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>คลิกปลดล็อกอ่านฟรีทั้ง 100 คำสั่ง (เชื่อม LINE @deu6776s)</span>
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
