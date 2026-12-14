import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { ArenaLivingBookReader } from "@/components/arenas/ArenaLivingBookReader";

export const metadata: Metadata = {
  title: "คัมภีร์ดักหลอก TGAT 1-2-3 (400 ข้อ • เฉลย 4 มิติ ฉบับ Living E-Book) | AiAon Arena",
  description:
    "ทดลองอ่านฟรี 24 ข้อตัวท็อป + Top 12 จุดดักหลอก + 1-Page Exam-Day Cheat Sheet อ่านลื่นบนมือถือและ iPad พร้อมเฉลย 4 มิติจากพี่ส้มจี๊ด AI",
  openGraph: {
    title: "คัมภีร์ดักหลอก TGAT 1-2-3 (Living E-Book & GoodNotes Edition)",
    description:
      "อ่านฟรี 24 ข้อตัวท็อป + จุดดักหลอก TGAT1-2-3 ฉบับ Living E-Book บนมือถือและ iPad",
    images: [{ url: "/tgatpro/assets/og-tgatpro.png", width: 1200, height: 630 }],
  },
};

export default async function TGATProBookPage({
  searchParams,
}: {
  searchParams: Promise<{ part?: string }>;
}) {
  const params = await searchParams;
  const initialPart = typeof params?.part === "string" ? params.part : "all";

  return (
    <PillarThemeWrapper pillar="edu">
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-sm font-bold text-[#C2410C]">
            🍊 กำลังเปิดคัมภีร์ดักหลอก TGAT 1-2-3...
          </div>
        }
      >
        <ArenaLivingBookReader initialPart={initialPart} />
      </Suspense>
    </PillarThemeWrapper>
  );
}
