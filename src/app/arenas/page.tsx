import type { Metadata } from "next";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { ArenasHubClient } from "@/components/arenas/ArenasHubClient";
import { ThaiTrustStrip } from "@/components/trust/ThaiTrustStrip";
import { PrePurchaseThreeQuestions } from "@/components/trust/PrePurchaseThreeQuestions";
import { EXAM_ARENAS_CATALOG } from "@/data/examArenasCatalog";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title:
    "ศูนย์รวมสนามซ้อมสอบออนไลน์ 11 สนาม ปี 2570 (5,540 ข้อสอบ 4 มิติ + OMR 2B + ชีตสรุปลายมือ 23 เล่ม)",
  description:
    "ซ้อมสอบออนไลน์ปี 2570 เหมือนลงสนามจริงครบ 11 สนาม: ก.พ. 2570 e-Exam ตัดเกณฑ์ 3 วิชา (GorPorPro), ครูผู้ช่วย 2570 (KruRank), นสต. ปราบปราม-อำนวยการ (PolicePro), TGAT TCAS70 (TGATPro), เข้า ม.1/ม.4 Gifted (M1Pro/M4Pro), คุรุสภา, รอง ผอ., ท้องถิ่น, ก.ล.ต., ออมสิน รวม 5,540 ข้อสอบเฉลย 4 มิติ + ชีตสรุป ShortNote 23 เล่ม ทดลองฟรี 15 ข้อ/วัน",
  keywords: [
    "ซ้อมสอบ ก.พ. 2570 e-Exam จับเวลา ตัดเกณฑ์ 3 วิชา",
    "แนวข้อสอบ ก.พ. 2570 กฎหมาย 6 ฉบับ เฉลยละเอียด",
    "ซ้อมสอบครูผู้ช่วย 2570 ภาค ข วิชาชีพครูและกฎหมายการศึกษา",
    "ซ้อมสอบ นสต. ปราบปราม 2570 จับเวลา 150 ข้อ 6 วิชา",
    "แนวข้อสอบเข้า ม.1 ห้องเรียนพิเศษ Gifted SMTE 2570",
    "ซ้อมสอบเข้า ม.4 ห้องเรียนพิเศษ วิทย์-คณิต 2570",
    "ซ้อมสอบ TGAT2 TGAT3 TCAS70 จับเวลา",
    "สนามซ้อมสอบออนไลน์ AiAon Exam Arena",
    "KruRank",
    "GorPorPro",
    "PolicePro",
    "TGATPro",
    "ชีตสรุปลายมือ ShortNote GoodNotes",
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
  // 2026 Google Rich Result format: Course list (ItemList wrapping Course items)
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AiAon Exam Arena Universe — 11 สนามซ้อมสอบออนไลน์ ปี 2570",
    description:
      "ศูนย์รวมสนามซ้อมสอบออนไลน์ทั้ง 11 สนามของ AiAon Tech รวม 5,540 ข้อสอบ 4 มิติชี้จุดหลอก พร้อมกระดาษ OMR 2B โหมดตีบอสจุดหลอก ดวล 1v1 AI & ห้องเพื่อน 6 หลัก และชีตสรุปลายมือ GoodNotes 23 เล่ม",
    url: "https://www.aiaon.tech/arenas",
    numberOfItems: EXAM_ARENAS_CATALOG.length,
    itemListElement: EXAM_ARENAS_CATALOG.map((arena, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        name: `${arena.name} — ${arena.fullTitle}`,
        description: arena.painPointHook,
        url: `https://www.aiaon.tech${arena.slugPath}`,
        image: `https://www.aiaon.tech${arena.ogImage}`,
        provider: {
          "@id": "https://www.aiaon.tech/#organization",
        },
      },
    })),
  };

  return (
    <PillarThemeWrapper pillar="tech" theme="arenas">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <JsonLd data={itemListJsonLd} />
      <ArenasHubClient />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-16 sm:px-6 lg:px-8">
        <ThaiTrustStrip variant="arenas" />
        <PrePurchaseThreeQuestions variant="arenas" productName="สนามซ้อมสอบออนไลน์ 11 สนาม (PRO)" />
      </div>
    </PillarThemeWrapper>
  );
}
