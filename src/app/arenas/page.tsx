import type { Metadata } from "next";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { ArenasHubClient } from "@/components/arenas/ArenasHubClient";
import { EXAM_ARENAS_CATALOG } from "@/data/examArenasCatalog";

export const metadata: Metadata = {
  title:
    "ศูนย์รวมสนามซ้อมสอบออนไลน์ 11 สนาม (5,540 ข้อสอบ 4 มิติ + OMR 2B + ตีบอส + ชีตสรุปลายมือ) — AiAon Exam Arena Hub",
  description:
    "ซ้อมสอบออนไลน์ให้เหมือนลงสนามจริงครบ 11 สนาม (TGATPro TCAS, KruRank ครูผู้ช่วย, KuruPro ใบประกอบครู, DirectorPro ผู้บริหาร สพฐ., ICPro ก.ล.ต., OmsinPro ออมสิน, GorPorPro ก.พ., SobTongtin ท้องถิ่น, PolicePro นายสิบตำรวจ, M1Pro ม.1, M4Pro ม.4) รวม 5,540 ข้อสอบเฉลย 4 มิติ กระดาษ OMR 2B ตีบอสจุดหลอก ดวล 1v1 AI & เพื่อน 6 หลัก และชีตสรุปลายมือ GoodNotes ทดลองฟรีทุกสนาม",
  keywords: [
    "สนามซ้อมสอบออนไลน์",
    "AiAon Exam Arena",
    "TGATPro สอบ TGAT TCAS",
    "ข้อสอบ TGAT 1 2 3",
    "KruRank สอบครูผู้ช่วย",
    "KuruPro ใบประกอบวิชาชีพครู",
    "DirectorPro สอบผู้บริหารสถานศึกษา",
    "สอบ รอง ผอ. ผอ. สพฐ.",
    "ICPro ก.ล.ต.",
    "OmsinPro ธนาคารออมสิน",
    "GorPorPro ก.พ. ภาค ก",
    "SobTongtin สอบท้องถิ่น",
    "PolicePro นายสิบตำรวจ",
    "M1Pro สอบเข้า ม.1",
    "M4Pro สอบเข้า ม.4",
    "ข้อสอบเฉลย 4 มิติ",
    "OMR 2B ออนไลน์",
    "ชีตสรุปลายมือ GoodNotes",
    "ครูอ้น AiAon Tech",
  ],
  alternates: {
    canonical: "https://www.aiaon.tech/arenas",
  },
  openGraph: {
    title:
      "AiAon Exam Arena Universe — ศูนย์รวม 11 สนามซ้อมสอบออนไลน์ (5,540 ข้อสอบ 4 มิติ)",
    description:
      "กระดาษ OMR 2B • ตีบอสจุดหลอก • ดวล 1v1 AI & ห้องเพื่อน 6 หลัก • ชีตสรุปลายมือ GoodNotes • แก๊ง 11 แมวติวเตอร์ AI ทดลองซ้อมฟรีทุกสนาม",
    url: "https://www.aiaon.tech/arenas",
    siteName: "AiAon Tech Ecosystem",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/krurank/assets/og-krurank.png",
        width: 1200,
        height: 630,
        alt: "AiAon Exam Arena Universe — 11 สนามซ้อมสอบออนไลน์ 5,540 ข้อสอบ 4 มิติ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AiAon Exam Arena Hub — 11 สนามซ้อมสอบออนไลน์ (5,540 ข้อสอบ 4 มิติ)",
    description:
      "ซ้อมสอบให้เหมือนลงสนามจริง ครบทั้ง OMR 2B ตีบอส ดวล 1v1 AI & เพื่อน 6 หลัก และชีตสรุปลายมือ ครบ 11 สนาม ทดลองฟรีทันที",
    images: ["/krurank/assets/og-krurank.png"],
  },
};

export default function ArenasHubPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AiAon Exam Arena Universe — 11 สนามซ้อมสอบออนไลน์",
    description:
      "ศูนย์รวมสนามซ้อมสอบออนไลน์ทั้ง 11 สนามของ AiAon Tech รวม 5,540 ข้อสอบ 4 มิติชี้จุดหลอก พร้อมกระดาษ OMR 2B โหมดตีบอสจุดหลอก ดวล 1v1 AI & ห้องเพื่อน 6 หลัก และชีตสรุปลายมือ GoodNotes",
    url: "https://www.aiaon.tech/arenas",
    numberOfItems: EXAM_ARENAS_CATALOG.length,
    itemListElement: EXAM_ARENAS_CATALOG.map((arena, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${arena.name} — ${arena.fullTitle}`,
      description: arena.painPointHook,
      url: `https://www.aiaon.tech${arena.slugPath}`,
      image: `https://www.aiaon.tech${arena.ogImage}`,
    })),
  };

  return (
    <PillarThemeWrapper pillar="tech">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <ArenasHubClient />
    </PillarThemeWrapper>
  );
}
