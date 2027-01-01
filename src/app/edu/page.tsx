import type { Metadata } from "next";
import { EduHubClient } from "@/components/edu/EduHubClient";
import { ThaiTrustStrip } from "@/components/trust/ThaiTrustStrip";
import { PrePurchaseThreeQuestions } from "@/components/trust/PrePurchaseThreeQuestions";

export const metadata: Metadata = {
  title:
    "AiAon Edu-Verse — ชุดกิจกรรมแก้ลูกติดจอ นิทาน 2 ภาษา & ใบงานปฐมวัย Hybrid QR แก๊ง 6 แมว (วัย 3–7 ปี)",
  description:
    "สื่อการสอนปฐมวัยและชุดกิจกรรมแก้ลูกติดจอ 3–7 ขวบ โดยครูอ้น AiAon Edu-Verse แก๊ง 6 แมว: ใบงานอนุบาล อ.1–อ.3 PDF ไม่มีลายน้ำ, นิทานก่อนนอน 2 ภาษา ไทย-อังกฤษ ฝึกสมอง EF, เพลงท่าทาง Hybrid QR และชุด EN 6-Pack แจกฟรีตัวอย่าง 80 หน้า!",
  keywords: [
    "ชุดกิจกรรมแก้ลูกติดจอ 3-7 ขวบ ใบงาน PDF พร้อมนิทาน EF",
    "นิทานก่อนนอน 2 ภาษา ไทย-อังกฤษ เด็ก 3-7 ขวบ ฝึกสมอง EF PDF",
    "ใบงานปฐมวัย 40 หน่วยการเรียนรู้ อ.1-อ.3 ไฟล์ PDF พร้อมพิมพ์ A4",
    "เพลงเด็กอนุบาลสอนแปรงฟันและไปโรงเรียนไม่ร้องไห้ พร้อมท่าทาง",
    "ใบงานลากเส้นก่อนเขียนและคัด ก-ฮ อนุบาล 1 PDF ไม่มีลายน้ำ",
    "ใบงานคณิตอนุบาล 3 เตรียมขึ้น ป.1 บวกลบเลข มิติสัมพันธ์ PDF",
    "สื่อการสอนปฐมวัย Hybrid QR Code ใบงานคู่เพลงท่าทางฝึก EF",
    "AiAon Edu-Verse แก๊ง 6 แมว",
  ],
  alternates: {
    canonical: "https://www.aiaon.tech/edu",
  },
  openGraph: {
    title:
      "AiAon Edu-Verse — ชุดกิจกรรมแก้ลูกติดจอ นิทาน 2 ภาษา & ใบงาน Hybrid QR แก๊ง 6 แมว",
    description:
      "สื่อการสอนเด็กเล็กไร้จอ + นิทาน 2 ภาษา + เพลงท่าทางฝึก EF (Boxset 9 ชุดใหญ่ HOME 349฿ / CLASS 499฿) แจกฟรีตัวอย่าง 80 หน้า!",
    url: "https://www.aiaon.tech/edu",
    images: [
      {
        url: "/edu/hero-banner-6cats.webp",
        width: 1280,
        height: 720,
        alt: "iAon Edu-Verse 6 Cats Squad",
      },
    ],
    type: "website",
  },
};

export default function EduVerseHubPage() {
  return (
    <div data-theme="edu" className="min-h-screen bg-[#FFFDF7] text-[#1C1917]">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <EduHubClient />
      <div className="bg-[#FFFDF7] pb-16">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
          <ThaiTrustStrip variant="edu" />
          <PrePurchaseThreeQuestions variant="edu" productName="AiAon Edu-Verse แก๊ง 6 แมว" />
        </div>
      </div>
    </div>
  );
}
