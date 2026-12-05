import { TeacherPrepView } from "@/components/prep/TeacherPrepView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KruRank AI + อัลบั้มเพลงช่วยจำกฎหมายครู | เตรียมสอบครูผู้ช่วย",
  description:
    "ไม่มีเวลาอ่านชีตเป็นปึกก็สอบติดครูผู้ช่วยได้! สูตรหูจำแม่น + มือกาไว: อัลบั้มเพลงช่วยจำ พ.ร.บ. (MP3 + เนื้อร้อง PDF) คู่เว็บแอปซ้อมสอบสด KruRank AI โดย ครูอ้น (iAon Tech)",
  keywords: [
    "สอบครูผู้ช่วย",
    "KruRank AI",
    "เพลงช่วยจำกฎหมายการศึกษา",
    "เพลงช่วยจำครูผู้ช่วย",
    "เว็บซ้อมสอบครูผู้ช่วย",
    "ติวสอบครูผู้ช่วย AI",
    "AiAon Prep",
    "ครูอ้น",
  ],
  openGraph: {
    title: "KruRank AI + อัลบั้มเพลงช่วยจำกฎหมายครู | เตรียมสอบครูผู้ช่วย",
    description:
      "เปลี่ยนเวลาขับรถเป็นคะแนนสอบด้วยอัลบั้มเพลงช่วยจำ พ.ร.บ. + ซ้อมดักจุดหลอกวันละ 3 นาทีบน KruRank AI โปรเปิดตัวคู่หู 390 ฿!",
    type: "website",
  },
};

export default function TeacherPrepPage() {
  return <TeacherPrepView />;
}
