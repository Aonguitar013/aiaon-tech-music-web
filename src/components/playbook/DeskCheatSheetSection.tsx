"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { Printer, Pin } from "lucide-react";

const QUICK_DESK_INDEX = [
  {
    group: "🌅 ต้นเทอม & เตรียมสอนรายสัปดาห์",
    items: [
      { code: "#001", name: "ตั้งค่า AI เป็นสถาปนิกวิชาการประจำตัว" },
      { code: "#006", name: "เสกแผนการสอน Active Learning โมเดล 5E" },
      { code: "#011", name: "คิดกิจกรรม Hook นำเข้าบทเรียน 5 นาทีแรก" },
    ],
  },
  {
    group: "📝 กลางภาค / ปลายภาค & วัดผล",
    items: [
      { code: "#005", name: "สร้างตารางเกณฑ์รูบริกส์ Analytic Rubric 4 ระดับ" },
      { code: "#021", name: "กางผังสร้างข้อสอบ Test Blueprint ตรงตัวชี้วัด" },
      { code: "#022", name: "ออกข้อสอบปรนัย HOTS 4 ตัวเลือก + วิเคราะห์ตัวลวง" },
    ],
  },
  {
    group: "🏅 เลื่อนวิทยฐานะ ว.PA & วิจัย / PLC",
    items: [
      { code: "#041", name: "สูตรเขียนประเด็นท้าทาย ว.PA ครบ 5 องค์ประกอบ" },
      { code: "#049", name: "วาง Storyboard คลิปการสอน 60 นาทีเก็บครบ 8 ตัวชี้วัด" },
      { code: "#074", name: "ย่อวิจัย 5 บท เหลือแผ่นเดียว (One-Page CAR)" },
    ],
  },
  {
    group: "🏛️ งานด่วนธุรการ & สื่อสารผู้ปกครอง",
    items: [
      { code: "#081", name: "ร่างบันทึกข้อความขออนุมัติจัดกิจกรรม/โครงการ" },
      { code: "#091", name: "ข้อความแจ้งผลสอบและสอบแก้ตัวเชิงบวกใน LINE" },
      { code: "#096", name: "โค้ด Google Sheets เด้งแจ้งเตือน Telegram 0 บาท" },
    ],
  },
];

export function DeskCheatSheetSection({
  themeMode,
  onTriggerPrint,
  onJumpToPrompt,
}: {
  themeMode: "light" | "dark";
  onTriggerPrint: () => void;
  onJumpToPrompt: (code: string) => void;
}) {
  return (
    <section
      id="chapter-cheatsheet"
      className="pb-chapter-break pb-print-avoid-break rounded-3xl border-2 p-5 sm:p-8 space-y-5 scroll-mt-28"
      style={{
        backgroundColor: "var(--pb-card)",
        borderColor: "var(--pb-border-strong)",
        boxShadow: "var(--pb-shadow)",
      }}
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: "var(--pb-border)" }}>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-prompt font-extrabold" style={{ color: "var(--pb-teal)" }}>
            <Pin className="w-3.5 h-3.5" />
            <span>SPECIAL PAGE 65 • 1-PAGE TEACHER DESK CHEAT SHEET</span>
          </div>
          <h3 className="font-prompt text-lg sm:text-2xl font-extrabold" style={{ color: "var(--pb-heading)" }}>
            โพยลัดแปะโต๊ะทำงานครู: 12 คำสั่ง AI ใช้บ่อยที่สุดตลอดปีการศึกษา
          </h3>
          <p className="font-prompt text-xs m-0" style={{ color: "var(--pb-muted)" }}>
            สั่งพิมพ์แผ่นนี้ติดโต๊ะในห้องพักครูได้เลย — เพื่อนครูสแกน QR มุมขวาล่างเพื่อเปิดคลังเต็ม 100 คำสั่งฟรีได้ทันที!
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerPrint}
          className="pb-no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-prompt text-xs font-extrabold transition cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>พิมพ์แผ่นสรุปแปะโต๊ะ (A4)</span>
        </button>
      </div>

      {/* 4 Quadrants Quick Reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {QUICK_DESK_INDEX.map((quad) => (
          <div
            key={quad.group}
            className="rounded-2xl border p-4 space-y-2.5"
            style={{
              backgroundColor: "var(--pb-subtle)",
              borderColor: "var(--pb-border)",
            }}
          >
            <div className="font-prompt text-xs sm:text-sm font-extrabold" style={{ color: "var(--pb-heading)" }}>
              {quad.group}
            </div>
            <ul className="space-y-1.5 font-prompt text-xs">
              {quad.items.map((it) => (
                <li key={it.code} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToPrompt(it.code.replace("#", ""))}
                    className="pb-mono-font font-extrabold px-1.5 py-0.5 rounded shrink-0 hover:underline cursor-pointer"
                    style={{
                      backgroundColor: "var(--pb-teal-soft)",
                      color: "var(--pb-teal)",
                    }}
                  >
                    {it.code}
                  </button>
                  <span style={{ color: "var(--pb-body)" }}>{it.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Formula + Scannable QR Code Strip */}
      <div
        className="rounded-2xl border p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--pb-amber-soft)",
          borderColor: "var(--pb-amber-border)",
        }}
      >
        <div className="space-y-1.5 text-left">
          <img
            src={
              themeMode === "dark"
                ? "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-dark.svg"
                : "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg"
            }
            alt="AiAon Tech"
            className="h-6 w-auto object-contain mb-1"
          />
          <div className="font-prompt text-xs sm:text-sm font-extrabold" style={{ color: "var(--pb-heading)" }}>
            ⚡ สูตรทองคำสั่ง AI ไม่ให้ตอบกว้าง: [สวมบทบาทผู้เชี่ยวชาญ] + [วิชา/ตัวชี้วัด] + [สั่งออกเป็นตาราง]
          </div>
          <div className="font-prompt text-xs" style={{ color: "var(--pb-body)" }}>
            สแกน QR Code เพื่อเปิดโหมดค้นหาคำสั่งสด &amp; ก๊อปปี้ใน 1 คลิกที่ <strong>www.aiaon.tech/playbook</strong> (LINE OA: <strong>@deu6776s</strong>)
          </div>
        </div>

        <div className="p-2.5 bg-white rounded-2xl border border-slate-200 shrink-0 flex flex-col items-center gap-1">
          <QRCodeSVG
            value="https://www.aiaon.tech/playbook"
            size={84}
            level="M"
          />
          <span className="font-mono text-[9px] font-bold text-slate-700">
            SCAN TO OPEN
          </span>
        </div>
      </div>
    </section>
  );
}
