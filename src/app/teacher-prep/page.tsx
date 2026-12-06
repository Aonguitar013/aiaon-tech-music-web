import { TeacherPrepView } from "@/components/prep/TeacherPrepView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KruRank — สนามซ้อมสอบครูผู้ช่วย + อัลบั้มเพลงช่วยจำกฎหมายครู",
  description:
    "ไม่มีเวลาอ่านชีตเป็นปึกก็สอบติดครูผู้ช่วยได้! สูตรหูจำแม่น + มือกาไว: อัลบั้มเพลงช่วยจำ พ.ร.บ. (MP3 + เนื้อร้อง PDF) คู่ KruRank — สนามซ้อมสอบครูผู้ช่วย โดย ครูอ้น (AiAon Tech)",
  keywords: [
    "สอบครูผู้ช่วย",
    "KruRank",
    "สนามซ้อมสอบครูผู้ช่วย",
    "เพลงช่วยจำกฎหมายการศึกษา",
    "เพลงช่วยจำครูผู้ช่วย",
    "เว็บซ้อมสอบครูผู้ช่วย",
    "ติวสอบครูผู้ช่วย",
    "AiAon Prep",
    "ครูอ้น",
  ],
  openGraph: {
    title: "KruRank — สนามซ้อมสอบครูผู้ช่วย + อัลบั้มเพลงช่วยจำกฎหมายครู",
    description:
      "เปลี่ยนเวลาขับรถเป็นคะแนนสอบด้วยอัลบั้มเพลงช่วยจำ พ.ร.บ. + ซ้อมดักจุดหลอกวันละ 3 นาทีบน KruRank — สนามซ้อมสอบครูผู้ช่วย โปรเปิดตัวคู่หู 390 ฿!",
    type: "website",
  },
};

export default function TeacherPrepPage() {
  return <TeacherPrepView />;
}
