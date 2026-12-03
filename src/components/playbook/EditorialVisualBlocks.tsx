"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Award,
  Gift,
  Copy,
  Check,
  ArrowRight,
  Compass,
  Clock,
  HelpCircle,
} from "lucide-react";
import {
  PLAYBOOK_PROLOGUE,
  type PlaybookChapter,
} from "@/data/playbook/ai-teacher-playbook-data";

export function PrologueVisualSection() {
  return (
    <section
      id="chapter-prologue"
      className="space-y-6 pb-8 border-b scroll-mt-32"
      style={{ borderColor: "var(--pb-border)" }}
    >
      {/* Editorial Label */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-prompt font-bold"
        style={{
          backgroundColor: "var(--pb-amber-soft)",
          borderColor: "var(--pb-amber-border)",
          color: "var(--pb-amber)",
        }}
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>PROLOGUE • ปฐมบทปลดแอกเวลาชีวิตครูไทย</span>
      </div>

      <h2
        className="font-prompt text-2xl sm:text-3xl font-extrabold leading-tight"
        style={{ color: "var(--pb-heading)" }}
      >
        {PLAYBOOK_PROLOGUE.headline}
      </h2>

      {/* Founder Authentic Quote Box */}
      <div
        className="pb-print-avoid-break rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row gap-4 items-start"
        style={{
          backgroundColor: "var(--pb-card)",
          borderColor: "var(--pb-border)",
          boxShadow: "var(--pb-shadow)",
        }}
      >
        <img
          src="/images/kru_aon_profile.webp"
          alt="ครูอ้น จิรวัฒน์ เดชเส้ง — โรงเรียนหาดใหญ่วิทยาลัย"
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border-2 border-[#0E7490]/30 shrink-0 bg-[#ECE9E2]"
        />
        <div className="space-y-2">
          <p
            className="pb-prose-text italic m-0"
            style={{ color: "var(--pb-body)" }}
          >
            “{PLAYBOOK_PROLOGUE.quote}”
          </p>
          <div className="font-prompt text-xs font-bold" style={{ color: "var(--pb-teal)" }}>
            — ครูจิรวัฒน์ เดชเส้ง (ครูอ้น) • ครู ค.ศ.2 โรงเรียนหาดใหญ่วิทยาลัย (ญ.ว.)
          </div>
        </div>
      </div>

      {/* Pain Points + Philosophy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-print-avoid-break">
        <div
          className="rounded-2xl border p-5 space-y-3"
          style={{
            backgroundColor: "var(--pb-card)",
            borderColor: "var(--pb-border)",
          }}
        >
          <div className="font-prompt text-sm font-extrabold text-rose-600 dark:text-rose-400">
            ⚠️ วงจรงานหนัก 4 ด่านที่ดูดพลังครูไทยทุกวัน
          </div>
          <ul className="space-y-2 pb-prose-text text-sm sm:text-[15px]">
            {PLAYBOOK_PROLOGUE.painPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-mono font-bold text-rose-500 shrink-0">{i + 1}.</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="rounded-2xl border p-5 flex flex-col justify-between space-y-3"
          style={{
            backgroundColor: "var(--pb-teal-soft)",
            borderColor: "var(--pb-teal-border)",
          }}
        >
          <div className="space-y-2">
            <div className="font-prompt text-sm font-extrabold" style={{ color: "var(--pb-teal)" }}>
              💡 หัวใจของ Creative Laziness (คนขี้เกียจที่สร้างสรรค์)
            </div>
            <p className="pb-prose-text text-sm sm:text-[15px] m-0" style={{ color: "var(--pb-heading)" }}>
              {PLAYBOOK_PROLOGUE.corePhilosophy}
            </p>
          </div>
          <div
            className="rounded-xl p-3 border text-xs font-prompt font-semibold"
            style={{
              backgroundColor: "var(--pb-card)",
              borderColor: "var(--pb-border)",
              color: "var(--pb-body)",
            }}
          >
            🎯 <strong>สมการทองคำของการสั่ง AI ในเล่มนี้:</strong>
            <div className="pb-mono-font mt-1 text-[#0E7490] dark:text-sky-400 font-bold">
              [บทบาทผู้เชี่ยวชาญ] + [บริบทห้องเรียน/ตัวชี้วัด] + [รูปแบบตารางพร้อมใช้]
            </div>
          </div>
        </div>
      </div>

      {/* 3 Iron Rules */}
      <div className="pb-print-avoid-break space-y-3">
        <h3 className="font-prompt text-lg font-extrabold" style={{ color: "var(--pb-heading)" }}>
          🛡️ กฎเหล็ก 3 ข้อในการสั่ง AI ให้ได้งานครูระดับส่งประกวด
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {PLAYBOOK_PROLOGUE.threeIronRules.map((rule) => (
            <div
              key={rule.num}
              className="rounded-2xl border p-4 space-y-2"
              style={{
                backgroundColor: "var(--pb-card)",
                borderColor: "var(--pb-border)",
              }}
            >
              <span
                className="pb-mono-font inline-block text-xs font-extrabold px-2.5 py-0.5 rounded-lg"
                style={{
                  backgroundColor: "var(--pb-amber-soft)",
                  color: "var(--pb-amber)",
                }}
              >
                RULE {rule.num}
              </span>
              <h4 className="font-prompt text-sm font-extrabold" style={{ color: "var(--pb-heading)" }}>
                {rule.title}
              </h4>
              <p className="pb-prose-text text-sm m-0" style={{ color: "var(--pb-muted)" }}>
                {rule.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Before vs After Comparison Table */}
      <div
        className="pb-print-avoid-break rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--pb-card)",
          borderColor: "var(--pb-border)",
        }}
      >
        <div
          className="px-4 sm:px-5 py-3 border-b flex items-center gap-2"
          style={{
            backgroundColor: "var(--pb-subtle)",
            borderColor: "var(--pb-border)",
          }}
        >
          <Clock className="w-4 h-4" style={{ color: "var(--pb-teal)" }} />
          <span className="font-prompt text-sm font-extrabold" style={{ color: "var(--pb-heading)" }}>
            ตารางเปรียบเทียบเวลาทำงานจริง: แบบเดิม vs. ใช้ Playbook เล่มนี้
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-prompt text-xs sm:text-sm">
            <thead>
              <tr
                className="border-b"
                style={{
                  backgroundColor: "var(--pb-subtle)",
                  borderColor: "var(--pb-border)",
                  color: "var(--pb-heading)",
                }}
              >
                <th className="py-2.5 px-4 font-bold">ภาระงานเอกสารครูไทย</th>
                <th className="py-2.5 px-3 font-bold text-rose-600 dark:text-rose-400">ทำแบบเดิม</th>
                <th className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">ใช้ 100 Prompts</th>
                <th className="py-2.5 px-4 font-bold">ผลลัพธ์ที่ได้</th>
              </tr>
            </thead>
            <tbody>
              {PLAYBOOK_PROLOGUE.beforeAfterTable.map((row, idx) => (
                <tr
                  key={idx}
                  className="border-b last:border-b-0"
                  style={{ borderColor: "var(--pb-border)" }}
                >
                  <td className="py-2.5 px-4 font-medium" style={{ color: "var(--pb-heading)" }}>
                    {row.task}
                  </td>
                  <td className="py-2.5 px-3 line-through opacity-75" style={{ color: "var(--pb-muted)" }}>
                    {row.before}
                  </td>
                  <td className="py-2.5 px-3 font-extrabold text-emerald-600 dark:text-emerald-400">
                    ⚡ {row.after}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold"
                      style={{
                        backgroundColor: "var(--pb-teal-soft)",
                        color: "var(--pb-teal)",
                      }}
                    >
                      {row.saved}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function ChapterIntroSection({ chapter }: { chapter: PlaybookChapter }) {
  return (
    <div className="space-y-5 mb-6">
      {/* Chapter Header Card */}
      <div
        className="pb-print-avoid-break rounded-3xl border p-5 sm:p-7 relative overflow-hidden"
        style={{
          backgroundColor: "var(--pb-card)",
          borderColor: "var(--pb-border)",
          boxShadow: "var(--pb-shadow)",
        }}
      >
        <div
          className="w-1.5 h-full absolute left-0 top-0"
          style={{ backgroundColor: chapter.accentHex }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span
            className="pb-mono-font text-xs font-extrabold px-3 py-1 rounded-full border"
            style={{
              backgroundColor: "var(--pb-teal-soft)",
              borderColor: "var(--pb-teal-border)",
              color: "var(--pb-teal)",
            }}
          >
            {chapter.badge}
          </span>
          <span
            className="text-xs font-prompt font-semibold"
            style={{ color: "var(--pb-muted)" }}
          >
            📖 สัดส่วนเล่มพิมพ์: {chapter.estimatedPages} ({chapter.promptCount} คำสั่ง)
          </span>
        </div>

        <h2
          className="font-prompt text-xl sm:text-2xl md:text-3xl font-extrabold leading-snug mb-2"
          style={{ color: "var(--pb-heading)" }}
        >
          บทที่ {chapter.number}: {chapter.title}
        </h2>
        <p
          className="font-prompt text-sm sm:text-base font-medium mb-3"
          style={{ color: "var(--pb-teal)" }}
        >
          {chapter.subtitle}
        </p>
        <p className="pb-prose-text m-0" style={{ color: "var(--pb-body)" }}>
          {chapter.introSummary}
        </p>
      </div>

      {/* Visual Architecture Flow Diagram (Mobile 375px + A4 Print Native) */}
      <div
        className="pb-print-avoid-break rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--pb-card)",
          borderColor: "var(--pb-border)",
        }}
      >
        <div className="flex items-center gap-2 mb-3.5">
          <Compass className="w-4 h-4" style={{ color: "var(--pb-teal)" }} />
          <h3 className="font-prompt text-sm sm:text-base font-extrabold" style={{ color: "var(--pb-heading)" }}>
            แผนผังกระบวนการทำงาน (Visual Workflow): {chapter.diagramTitle}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {chapter.diagramSteps.map((st, idx) => (
            <div
              key={st.step}
              className="rounded-xl border p-3.5 relative flex flex-col justify-between"
              style={{
                backgroundColor: "var(--pb-subtle)",
                borderColor: "var(--pb-border)",
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span
                    className="pb-mono-font text-[10px] font-extrabold px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: "var(--pb-teal-soft)",
                      color: "var(--pb-teal)",
                    }}
                  >
                    {st.step}
                  </span>
                  {idx < chapter.diagramSteps.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5 hidden lg:block"
                      style={{ color: "var(--pb-muted)" }}
                    />
                  )}
                </div>
                <div
                  className="font-prompt text-xs sm:text-sm font-extrabold mb-1"
                  style={{ color: "var(--pb-heading)" }}
                >
                  {st.title}
                </div>
                <p
                  className="pb-prose-text text-xs sm:text-[13.5px] leading-relaxed m-0"
                  style={{ color: "var(--pb-muted)" }}
                >
                  {st.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Authentic Yorwor (ญ.ว.) Case Box */}
      <div
        className="pb-print-avoid-break rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--pb-amber-soft)",
          borderColor: "var(--pb-amber-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-prompt font-extrabold"
            style={{ color: "var(--pb-amber)" }}
          >
            <Award className="w-4 h-4" />
            <span>{chapter.yorworCase.badge}</span>
          </span>
          <span
            className="text-[11px] font-prompt font-bold px-2.5 py-0.5 rounded-full border"
            style={{
              backgroundColor: "var(--pb-card)",
              borderColor: "var(--pb-amber-border)",
              color: "var(--pb-heading)",
            }}
          >
            ⚡ {chapter.yorworCase.metric}
          </span>
        </div>
        <h4
          className="font-prompt text-sm sm:text-base font-extrabold mb-1"
          style={{ color: "var(--pb-heading)" }}
        >
          {chapter.yorworCase.title}
        </h4>
        <p className="pb-prose-text text-sm sm:text-[15px] m-0" style={{ color: "var(--pb-body)" }}>
          {chapter.yorworCase.story}
        </p>
      </div>
    </div>
  );
}

export function ChapterFooterBonusSection({
  chapter,
  isUnlocked,
  onRequestUnlock,
  onCopiedToast,
}: {
  chapter: PlaybookChapter;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
  onCopiedToast: (msg: string) => void;
}) {
  const [copiedBonus, setCopiedBonus] = useState(false);
  const canAccessBonus = isUnlocked || chapter.number === 1;

  const handleCopyBonus = async () => {
    if (!canAccessBonus) {
      onRequestUnlock();
      return;
    }
    try {
      await navigator.clipboard.writeText(chapter.bonusAsset.copyContent);
      setCopiedBonus(true);
      onCopiedToast(`คัดลอกของแถม ${chapter.bonusAsset.code} เรียบร้อยแล้ว!`);
      setTimeout(() => setCopiedBonus(false), 2200);
    } catch {
      onCopiedToast("คัดลอกข้อความสำเร็จ!");
    }
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Comprehension Checkpoint */}
      <div
        className="pb-print-avoid-break rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--pb-subtle)",
          borderColor: "var(--pb-border)",
        }}
      >
        <div className="flex items-start gap-2.5 mb-2">
          <HelpCircle
            className="w-4 h-4 shrink-0 mt-1"
            style={{ color: "var(--pb-teal)" }}
          />
          <h4
            className="font-prompt text-sm sm:text-base font-extrabold"
            style={{ color: "var(--pb-heading)" }}
          >
            {chapter.checkpoint.question}
          </h4>
        </div>
        <ul className="space-y-1.5 pl-6 pb-prose-text text-sm sm:text-[15px]">
          {chapter.checkpoint.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* High-Value Bonus Asset Card */}
      <div
        className="pb-print-avoid-break rounded-2xl border-2 p-4 sm:p-6"
        style={{
          backgroundColor: "var(--pb-card)",
          borderColor: "var(--pb-teal-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-prompt font-extrabold"
            style={{
              backgroundColor: "var(--pb-teal-soft)",
              color: "var(--pb-teal)",
            }}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>ของแถมประจำบทที่ {chapter.number} ({chapter.bonusAsset.code})</span>
          </span>

          <button
            type="button"
            onClick={handleCopyBonus}
            className="pb-no-print inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0E7490] hover:bg-[#0F766E] text-white font-prompt text-xs font-bold transition cursor-pointer"
          >
            {copiedBonus ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBonus ? "คัดลอกแล้ว!" : chapter.bonusAsset.copyLabel}</span>
          </button>
        </div>

        <h4
          className="font-prompt text-base sm:text-lg font-extrabold mb-1.5"
          style={{ color: "var(--pb-heading)" }}
        >
          {chapter.bonusAsset.title}
        </h4>
        <p className="pb-prose-text text-sm mb-3" style={{ color: "var(--pb-muted)" }}>
          {chapter.bonusAsset.description}
        </p>

        {canAccessBonus ? (
          <div
            className="rounded-xl border p-3.5 overflow-x-auto"
            style={{
              backgroundColor: "var(--pb-code-bg)",
              borderColor: "var(--pb-border)",
            }}
          >
            <pre className="pb-prompt-pre text-xs sm:text-sm m-0" style={{ color: "var(--pb-heading)" }}>
              {chapter.bonusAsset.copyContent}
            </pre>
          </div>
        ) : (
          <button
            type="button"
            onClick={onRequestUnlock}
            className="pb-no-print w-full py-3 px-4 rounded-xl border border-dashed text-xs font-prompt font-bold text-center cursor-pointer transition hover:opacity-90"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-amber)",
              color: "var(--pb-heading)",
            }}
          >
            🔒 ปลดล็อกฟรีผ่าน LINE @deu6776s เพื่อคัดลอกเทมเพลตและซอร์สโค้ดของแถมบทนี้
          </button>
        )}

        {chapter.bonusAsset.bridgeHref && chapter.bonusAsset.bridgeLabel && (
          <div className="pb-no-print mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: "var(--pb-border)" }}
          >
            <span className="text-xs font-prompt" style={{ color: "var(--pb-muted)" }}>
              🚀 ต้องการระบบสำเร็จรูปพร้อมใช้โดยไม่ต้องตั้งค่าเอง?
            </span>
            <Link
              href={chapter.bonusAsset.bridgeHref}
              className="inline-flex items-center gap-1.5 text-xs font-prompt font-extrabold hover:underline"
              style={{ color: "var(--pb-teal)" }}
            >
              <span>{chapter.bonusAsset.bridgeLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
