import type { Metadata } from "next";
import { Systems20HubView } from "@/components/catalog/Systems20HubView";
import { SYSTEMS_20_CATALOG } from "@/data/systems-20-catalog";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "คลัง 21 ระบบโรงเรียน Google Apps Script, AI OS & Automation ซื้อขาด ไม่มีรายเดือน",
  description:
    "รวมครบ 21 ระบบพร้อมใช้โดยครูอ้น AiAon Tech: ระบบห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01 (แจกฟรี 0฿), ระบบแจ้งซ่อม+ยานพาหนะ, เช็กชื่อ QR ส่งออก ปพ.5, สไลด์ ว.PA เว็บโค้ด และ AI Agents ทำงานบน Google Sheets ข้อมูลอยู่ใน Drive โรงเรียน 100%",
  keywords: [
    "ระบบโรงเรียน Google Apps Script",
    "ระบบแจ้งซ่อมโรงเรียน Google Apps Script",
    "ระบบเช็กชื่อนักเรียน Google Sheets QR Code ปพ.5",
    "ระบบสารสนเทศสถานศึกษา ซื้อขาด ไม่ต้องเช่าโฮสติ้ง",
    "ห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01",
    "สไลด์ประเมิน ว.PA แบบเว็บโค้ด",
    "AiAon Tech",
  ],
  alternates: {
    canonical: "https://www.aiaon.tech/systems",
  },
};

export default function Systems20HubPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "คลังระบบโรงเรียน Google Apps Script & AI Automation — AiAon Tech",
    url: "https://www.aiaon.tech/systems",
    numberOfItems: SYSTEMS_20_CATALOG.length,
    itemListElement: SYSTEMS_20_CATALOG.map((sys, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "SoftwareApplication",
        name: `[${sys.sku}] ${sys.title}`,
        description: sys.tagline,
        applicationCategory: "EducationalApplication",
        url: `https://www.aiaon.tech/systems/${sys.sku}`,
        offers: {
          "@type": "Offer",
          price: sys.diyPriceTHB,
          priceCurrency: "THB",
          availability: "https://schema.org/InStock",
        },
      },
    })),
  };

  return (
    <>
      <JsonLd data={itemListJsonLd} />
      <Systems20HubView />
    </>
  );
}
