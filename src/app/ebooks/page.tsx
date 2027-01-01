import { EbooksCatalogView } from "@/components/ebooks/EbooksCatalogView";
import { ThaiTrustStrip } from "@/components/trust/ThaiTrustStrip";
import { PrePurchaseThreeQuestions } from "@/components/trust/PrePurchaseThreeQuestions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "แจกฟรี 5 คัมภีร์ Deep Research 2570 (0฿) & คลัง 31 E-Book ครูไทย ว.PA",
  description:
    "โหลดฟรี 0฿ ชุด 5 คัมภีร์ Deep Research 2570 (62 หน้า A4: 6 กฎหมายสอบเปลี่ยนใหม่, พัสดุโรงเรียน สพฐ., Solo Creator AI, คลิปสั้น & LINE OA, ส่งออกสื่อเด็ก TPT/KDP) พร้อมคลัง 31 E-Book คู่มือ ว.PA Mastery โดยครูอ้น AiAon Tech",
  keywords: [
    "แจกฟรี E-Book 2570",
    "6 กฎหมายสอบเปลี่ยนใหม่ 2570",
    "คู่มือจัดซื้อสื่อดิจิทัลโรงเรียน สพฐ.",
    "คู่มือ E-Book ว.PA 2569 2570 ครบขั้นตอน DPA ครูชำนาญการพิเศษ",
    "ตัวอย่างประเด็นท้าทาย ว.PA 2570 แยก 8 กลุ่มสาระ",
    "E-book ครูไทย",
    "100 คำสั่ง AI งานครู",
    "วิจัยในชั้นเรียน CAR 5 บท",
    "AiAon Tech",
    "ครูอ้น จิรวัฒน์ เดชเส้ง",
  ],
  alternates: {
    canonical: "https://www.aiaon.tech/ebooks",
  },
  openGraph: {
    title: "🎁 แจกฟรี 5 คัมภีร์ Deep Research 2570 (0฿) & คลัง E-Book ครูไทย | AiAon Tech",
    description:
      "ของขวัญปีใหม่ 2570 โหลด PDF ฟรี 1 คลิก ครบ 5 เล่ม 62 หน้า A4 ไม่ต้องกรอกฟอร์ม พร้อมคลัง 31 E-Book คู่มือ ว.PA และ AI งานครู",
    url: "https://www.aiaon.tech/ebooks",
    type: "website",
  },
};

export default function EbooksPage() {
  return (
    <div data-theme="edu" className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <EbooksCatalogView />
      <div className="bg-[#FAF8F5] pb-16">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
          <ThaiTrustStrip variant="ebooks" />
          <PrePurchaseThreeQuestions variant="ebooks" productName="คลัง E-Book ครูไทย ว.PA & คัมภีร์ 2570" />
        </div>
      </div>
    </div>
  );
}
