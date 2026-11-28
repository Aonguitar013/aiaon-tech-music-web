import React, { Suspense } from "react";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { LivingBookReader } from "@/components/playbook/LivingBookReader";

function PlaybookLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F172A] flex items-center justify-center p-6 font-prompt">
      <div className="rounded-3xl bg-white border border-[#E2E8F0] px-8 py-6 shadow-xs text-center space-y-2">
        <div className="text-sm font-extrabold text-[#0E7490]">
          📘 กำลังเปิดหนังสือ THE AI TEACHER PLAYBOOK...
        </div>
        <div className="text-xs text-[#475569]">
          กำลังโหลดคลัง 100 คำสั่งลับ &amp; ระบบจัดหน้ากระดาษถนอมสายตา
        </div>
      </div>
    </div>
  );
}

export default function PlaybookPage() {
  return (
    <PillarThemeWrapper pillar="tech">
      <Suspense fallback={<PlaybookLoadingFallback />}>
        <LivingBookReader />
      </Suspense>
    </PillarThemeWrapper>
  );
}
