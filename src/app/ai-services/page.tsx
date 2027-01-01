import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AiArbitrageHubClient } from "@/components/ai-services/AiArbitrageHubClient";
import { ThaiTrustStrip } from "@/components/trust/ThaiTrustStrip";
import { PrePurchaseThreeQuestions } from "@/components/trust/PrePurchaseThreeQuestions";
import { AI_ARBITRAGE_SERVICES, AI_SERVICES_FAQ } from "@/data/ai-arbitrage-catalog";

export const metadata: Metadata = {
  title: {
    absolute: "AiAon AI Services 2570 — ตรวจคลิป ว.PA, ซ้อมสัมภาษณ์เสียงสด, วิจัย 5 บท & ตรวจใบงาน ปพ.5 | AiAon Tech",
  },
  description:
    "4 บริการผู้ช่วย AI เฉพาะทางสำหรับครูไทยปี 2570: ตรวจแผนและคลิป ว.PA/DPA พร้อม Timestamp (590–990฿), ซ้อมสัมภาษณ์ ภาค ค เสียงสด 5 มิติ (490–990฿), วิจัยในชั้นเรียน 5 บทสถิติ Python เป๊ะ 100% (390฿), และ AI Vision ตรวจใบงานลง ปพ.5/SGS (590฿/เทอม) ปลอดภัยตาม PDPA",
  alternates: {
    canonical: "/ai-services",
  },
  openGraph: {
    title: "AiAon AI Services 2570 — 4 บริการ AI เรือธงลดภาระงานครูไทย | AiAon Tech",
    description:
      "ตรวจคลิป ว.PA/DPA 8+4 ตัวชี้วัด · ซ้อมสัมภาษณ์ภาค ค เสียงสด Gemini Live · ทำวิจัย 5 บทสถิติ Python + Word TH SarabunPSK · สแกนใบงานลง ปพ.5/SGS อัตโนมัติ",
    url: "https://www.aiaon.tech/ai-services",
    siteName: "AiAon Tech",
    locale: "th_TH",
    type: "website",
  },
};

const AI_SERVICES_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.aiaon.tech/ai-services#webpage",
      url: "https://www.aiaon.tech/ai-services",
      name: "AiAon AI Services 2570 — 4 บริการ AI เรือธงสำหรับครูไทย",
      description:
        "รวม 4 บริการ AI เฉพาะทางสำหรับครูและผู้บริหารสถานศึกษาไทย: ตรวจคลิป DPA/ว.PA, ซ้อมสัมภาษณ์เสียงสดภาค ค, วิจัยในชั้นเรียน 5 บท Python, และ AI Vision ตรวจใบงานลง ปพ.5/SGS",
      inLanguage: "th-TH",
      isPartOf: { "@id": "https://www.aiaon.tech/#website" },
    },
    {
      "@type": "ItemList",
      "@id": "https://www.aiaon.tech/ai-services#list",
      name: "4 บริการเรือธง AiAon AI Services",
      numberOfItems: AI_ARBITRAGE_SERVICES.length,
      itemListElement: AI_ARBITRAGE_SERVICES.map((svc, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Service",
          name: svc.title,
          description: svc.subtitle,
          serviceType: "Educational AI Service",
          provider: { "@id": "https://www.aiaon.tech/#organization" },
          offers: {
            "@type": "Offer",
            priceCurrency: "THB",
            price: svc.tiers[0].priceThb,
            availability: "https://schema.org/InStock",
            url: "https://www.aiaon.tech/ai-services",
          },
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.aiaon.tech/ai-services#faq",
      mainEntity: AI_SERVICES_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    },
  ],
};

export default function AiServicesPage() {
  return (
    <main data-theme="systems" className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <JsonLd data={AI_SERVICES_JSONLD} />
      <AiArbitrageHubClient />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-16 sm:px-6 lg:px-8">
        <ThaiTrustStrip variant="ai-services" />
        <PrePurchaseThreeQuestions variant="ai-services" productName="บริการ AI Services 2570" />
      </div>
    </main>
  );
}
