import { TeacherPrepView } from "@/components/prep/TeacherPrepView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "กลุ่ม Telegram ติวสอบ + KruRank AI + เพลงช่วยจำครูผู้ช่วย | AiAon Tech",
  description:
    "เตรียมสอบครูผู้ช่วยยุคใหม่ครบ 3 ระบบ: กลุ่ม Telegram ส่งข้อสอบตามรอบเวลาฝึกทำในกลุ่มเลย, เว็บแอปซ้อมสอบสด KruRank AI พร้อมอันดับประเทศ และอัลบั้มเพลงช่วยจำกฎหมายครู โดย ครูอ้น (iAon Tech)",
  keywords: [
    "สอบครูผู้ช่วย",
    "กลุ่ม Telegram สอบครูผู้ช่วย",
    "KruRank AI",
    "บอทข้อสอบครูผู้ช่วย",
    "เพลงช่วยจำกฎหมายการศึกษา",
    "ติวสอบครูผู้ช่วย AI",
    "AiAon Prep",
    "ครูอ้น",
  ],
  openGraph: {
    title: "กลุ่ม Telegram ติวสอบ + KruRank AI + เพลงช่วยจำครูผู้ช่วย | AiAon Tech",
    description:
      "บอทส่งข้อสอบเข้ากลุ่ม Telegram 3 เวลา + เว็บแอปซ้อมสอบสด KruRank AI + เพลงช่วยจำ พ.ร.บ. ฟังติดหู สอบติดในรอบเดียว!",
    type: "website",
  },
};

export default function TeacherPrepPage() {
  return <TeacherPrepView />;
}
