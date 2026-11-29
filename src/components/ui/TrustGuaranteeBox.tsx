"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Zap, Wrench, FileText, Gem } from "lucide-react";

interface TrustGuaranteeBoxProps {
  variant: "school" | "edu";
  className?: string;
}

export function TrustGuaranteeBox({
  variant,
  className = "",
}: TrustGuaranteeBoxProps) {
  const isEdu = variant === "edu";

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 shadow-2xs font-prompt ${
        isEdu
          ? "bg-[#FFFDF7] border-amber-200/90 text-[#1E293B]"
          : "bg-[#FAF8F5] border-[#E2E8F0] text-[#1E293B]"
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#0F172A]">
          <ShieldCheck
            className={`w-4 h-4 shrink-0 ${
              isEdu ? "text-amber-600" : "text-emerald-600"
            }`}
          />
          <span>
            มั่นใจก่อนโอน — ระบบอัตโนมัติ 24 ชม. โดยครูอ้น (รร.หาดใหญ่วิทยาลัย)
          </span>
        </div>
        <Link
          href="/refund"
          className="text-[11px] font-bold text-[#2563EB] hover:underline underline-offset-2 shrink-0"
        >
          ดูเงื่อนไข &amp; นโยบายคืนเงิน →
        </Link>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-[#334155] leading-relaxed">
        <li className="flex items-start gap-2 rounded-xl bg-white/90 border border-slate-200/70 p-2.5">
          <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#0F172A]">
              โอนปุ๊บ รับไฟล์ปั๊บ (ไม่ต้องรอแอดมิน):
            </strong>{" "}
            ส่งสลิปใน LINE ระบบ AI ตรวจยอดและส่งลิงก์ดาวน์โหลดให้ทันทีใน 1 นาที
          </span>
        </li>

        {isEdu ? (
          <li className="flex items-start gap-2 rounded-xl bg-white/90 border border-slate-200/70 p-2.5">
            <FileText className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0F172A]">
                ไฟล์ PDF คมชัด ปริ้นต์กี่ครั้งก็ได้:
              </strong>{" "}
              เปิดจากมือถือสั่งปริ้นต์ A4 ได้ทั้งสีและขาว-ดำ ปลอดภัยไร้จอ 100%
            </span>
          </li>
        ) : (
          <li className="flex items-start gap-2 rounded-xl bg-white/90 border border-slate-200/70 p-2.5">
            <Wrench className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0F172A]">
                ไม่เก่งไอทีก็ใช้ได้ 100%:
              </strong>{" "}
              ทุกชุดมีคู่มือภาษาไทยแบบทำตามทีละขั้น (หรือเลือกบริการให้ผมช่วยติดตั้งให้จบก็ได้ครับ)
            </span>
          </li>
        )}

        <li className="flex items-start gap-2 rounded-xl bg-white/90 border border-slate-200/70 p-2.5">
          <Gem className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#0F172A]">
              จ่ายครั้งเดียว ไม่มีรายเดือนแอบแฝง:
            </strong>{" "}
            ไฟล์และระบบเป็นของคุณ 100% ใช้งานได้ตลอดชีพ
          </span>
        </li>
      </ul>
    </div>
  );
}
