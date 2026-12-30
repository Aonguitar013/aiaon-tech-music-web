"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldAlert,
} from "lucide-react";
import {
  EXAM_CALENDAR_UPDATED_THAI,
  LAW_CHANGES_2570,
} from "@/data/examCountdownCalendar";

export function ExamLawChanges2570Section() {
  return (
    <section
      id="law-changes-2570"
      aria-labelledby="law-changes-2570-heading"
      className="py-12 sm:py-16 bg-[#FAF8F5] border-b border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#9F1239]">
                <Scale className="w-3.5 h-3.5" />
                LAW &amp; CRITERIA RADAR 2570 • อัปเดต {EXAM_CALENDAR_UPDATED_THAI}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-xs font-semibold text-[#78350F]">
                ระวังตำราเก่าเฉลยผิด!
              </span>
            </div>
            <h2
              id="law-changes-2570-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt tracking-tight"
            >
              6 จุดเปลี่ยนกฎหมาย &amp; เกณฑ์สอบใหม่ ปี 2567–2570
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              สรุปตัวบทกฎหมายและหลักเกณฑ์ที่เปลี่ยนจริงจากราชกิจจานุเบกษาและประกาศหน่วยงานทางการ (ก.พ., ก.ค.ศ., คุรุสภา, ก.ตร., สถ.) เพื่อให้ผู้เตรียมสอบไม่หลงกลข้อสอบเก่าที่ล้าสมัยแล้ว
            </p>
          </div>
        </div>

        {/* 6 Law Change Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {LAW_CHANGES_2570.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-3xl bg-white border shadow-[0_6px_18px_rgba(15,23,42,0.04)] overflow-hidden ${
                item.isPendingDraft
                  ? "border-[#FDBA74] ring-1 ring-[#FED7AA]"
                  : "border-[#E2E8F0]"
              }`}
            >
              {/* Top Strip */}
              <div
                className="h-1.5 w-full"
                style={{
                  background: item.isPendingDraft
                    ? "linear-gradient(90deg, #DC2626, #F59E0B)"
                    : "linear-gradient(90deg, #2563EB, #0EA5E9)",
                }}
              />

              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        item.isPendingDraft
                          ? "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]"
                          : "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                      }`}
                    >
                      {item.isPendingDraft ? (
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                      ) : (
                        <Scale className="w-3 h-3 shrink-0" />
                      )}
                      {item.badge}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#94A3B8]">
                      #{item.number}
                    </span>
                  </div>

                  {/* Title & Effective Date */}
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-[#0F172A] font-prompt leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-[#64748B]">
                      อ้างอิง: {item.effectiveDate}
                    </p>
                  </div>

                  {/* Old Trap vs New Rule */}
                  <div className="space-y-2 pt-1">
                    <div className="rounded-2xl bg-[#FFF1F2]/70 border border-[#FECDD3] px-3 py-2 text-xs text-[#881337] leading-relaxed">
                      <span className="inline-flex items-center gap-1 font-bold text-[#9F1239] mr-1">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        กับดักตำราเก่า:
                      </span>
                      {item.oldTrap}
                    </div>
                    <div className="rounded-2xl bg-[#ECFDF5]/70 border border-[#A7F3D0] px-3 py-2.5 text-xs text-[#064E3B] leading-relaxed">
                      <span className="inline-flex items-center gap-1 font-bold text-[#065F46] mr-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        เกณฑ์ปัจจุบัน 2570:
                      </span>
                      {item.newRule}
                    </div>
                  </div>
                </div>

                {/* Affected Arenas Links */}
                <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    สนามที่กระทบ:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.affectedArenas.map((arena) => (
                      <a
                        key={`${item.id}-${arena.slugPath}`}
                        href={arena.slugPath}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-semibold transition-colors"
                      >
                        <span>ซ้อม {arena.name}</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Footer Note */}
        <p className="text-xs text-[#64748B] text-center">
          * ทีมวิชาการ AiAon Tech ตรวจสอบเทียบราชกิจจานุเบกษาและหนังสือเวียนทางการ ณ วันที่ {EXAM_CALENDAR_UPDATED_THAI} พร้อมตรวจทานจุดหลอกในคลังข้อสอบต่อเนื่องทุกสนาม
        </p>
      </div>
    </section>
  );
}
