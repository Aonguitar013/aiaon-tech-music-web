import { EbooksCatalogView } from "@/components/ebooks/EbooksCatalogView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "คลัง 31 E-Book คู่มือครูไทย & ว.PA 2569–2570 ครบขั้นตอน DPA",
  description:
    "คลัง 31 E-Book ครูไทยโดยครูอ้น AiAon Tech: คู่มือ ว.PA Mastery Vol.3 ปี 2569–2570 ครบขั้นตอนระบบ DPA, ตัวอย่างประเด็นท้าทาย 8 กลุ่มสาระ, เช็กลิสต์ถ่ายคลิปการสอน 60 นาที, 100 คำสั่ง AI งานครู และวิจัยในชั้นเรียน โหลด PDF A4 พร้อมใช้",
  keywords: [
    "คู่มือ E-Book ว.PA 2569 2570 ครบขั้นตอน DPA ครูชำนาญการพิเศษ",
    "ตัวอย่างประเด็นท้าทาย ว.PA 2570 แยก 8 กลุ่มสาระ",
    "เช็กลิสต์ถ่ายคลิปการสอน 60 นาที ส่งระบบ DPA ว.PA",
    "แบบฟอร์ม PA1 PA2 PA3 ปีงบประมาณ 2570",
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
    title: "คลัง 31 E-Book คู่มือครูไทย & ว.PA 2569–2570 ครบขั้นตอน DPA | AiAon Tech",
    description:
      "คู่มือ ว.PA Mastery Vol.3 (199฿), ประเด็นท้าทาย 8 กลุ่มสาระ, 100 คำสั่ง AI งานครู และ E-Book นวัตกรรมการสอน โหลดไฟล์ PDF A4 ได้ทันที",
    url: "https://www.aiaon.tech/ebooks",
    type: "website",
  },
};

export default function EbooksPage() {
  return <EbooksCatalogView />;
}
