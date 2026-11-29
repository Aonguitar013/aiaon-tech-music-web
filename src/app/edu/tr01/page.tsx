import type { Metadata } from "next";
import { Tr01HubView } from "@/components/edu/Tr01HubView";

export const metadata: Metadata = {
  title:
    "EDU-TR01 สมุดคัดลายมือเส้นประแก๊ง 6 แมว: ก–ฮ, A–Z & 0–20 (40 หน้า) — กระดานฝึกเขียนนิ้ว & โหลดฟรี 5 หน้า",
  description:
    "หน้า Hybrid QR ประจำสมุดคัดลายมือเส้นประ EDU-TR01 แก๊ง 6 แมว 40 หน้าเต็ม (ลากเส้นพื้นฐาน + ก–ฮ 44 ตัว + A–Z + ตัวเลข 0–20): ทดลองฝึกเขียนนิ้วบนจอพร้อมเสียงอ่าน TH/EN ฟรี และโหลดชุดทดลองฟรี 5 หน้า!",
  openGraph: {
    title:
      "EDU-TR01 สมุดคัดลายมือเส้นประแก๊ง 6 แมว: ก–ฮ, A–Z & 0–20 (40 หน้า • เริ่ม 59฿!)",
    description:
      "ลากเส้นพื้นฐาน + ก–ฮ ครบ 44 ตัว + A–Z + ตัวเลข 0–20 + กระดานฝึกเขียนนิ้วบนจอฟรี ไร้โฆษณา โหลดฟรี 5 หน้า!",
    url: "https://www.aiaon.tech/edu/tr01",
    images: [
      {
        url: "/edu/tr01/mockup-01-cover.webp",
        width: 1200,
        height: 1200,
        alt: "EDU-TR01 The 6 Cats Gentle Heart Tracing & Handwriting Workbook (40 Pages)",
      },
    ],
    type: "website",
  },
};

export default function EduTr01Page() {
  return <Tr01HubView />;
}
