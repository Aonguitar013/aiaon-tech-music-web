import type { Metadata } from "next";
import { Sarabun, JetBrains_Mono } from "next/font/google";
import React from "react";
import "./playbook-print.css";

const sarabun = Sarabun({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-sarabun",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THE AI TEACHER PLAYBOOK: 100 คำสั่งลับ & ทางลัดเสกงานครูใน 5 นาที (Living Book)",
  description:
    "คู่มือภาคปฏิบัติฉบับครูไทยโดย ครูอ้น (รร.หาดใหญ่วิทยาลัย): รวมครบ 100 คำสั่ง AI พร้อมใช้ เสกแผน Active Learning, ข้อสอบ Bloom, ประเด็นท้าทาย ว.PA 15 ตัวชี้วัด, วิจัย 5 บท & PLC และระบบธุรการ 0 บาท เปิดอ่านสดและพิมพ์ PDF A4 ฟรี!",
  keywords: [
    "THE AI TEACHER PLAYBOOK",
    "100 คำสั่ง AI ครู",
    "Prompt ครูไทย",
    "ประเด็นท้าทาย ว.PA",
    "แผนการสอน Active Learning",
    "วิจัยในชั้นเรียน 5 บท",
    "ครูอ้น iAon Tech",
    "โรงเรียนหาดใหญ่วิทยาลัย",
  ],
  openGraph: {
    title: "📘 THE AI TEACHER PLAYBOOK: 100 คำสั่งลับเสกงานครูใน 5 นาที (อ่านฟรี 0 บาท)",
    description:
      "Interactive Living Book สำหรับครูไทย ก๊อปปี้คำสั่งใน 1 คลิก ปรับขนาดตัวอักษร โหมดถนอมสายตา และพิมพ์เป็น PDF A4 ลง iPad/GoodNotes ได้ทันที!",
    url: "https://www.aiaon.tech/playbook",
    images: [
      {
        url: "/images/ebooks/ai_teacher_playbook_3d.png",
        width: 1200,
        height: 900,
        alt: "THE AI TEACHER PLAYBOOK — 100 Prompts by Kru Aon",
      },
    ],
    type: "book",
  },
};

export default function PlaybookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${sarabun.variable} ${jetbrainsMono.variable} w-full overflow-x-clip`}>
      {children}
    </div>
  );
}
