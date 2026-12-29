import { TeacherPrepView } from "@/components/prep/TeacherPrepView";
import { Systems20ShowcaseSection } from "@/components/catalog/Systems20ShowcaseSection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KruRank — สนามซ้อมสอบครูผู้ช่วย 1,920 ข้อ (ครบ 14 วิชาเอก) + เพลงช่วยจำกฎหมายครู",
  description:
    "ซ้อมสอบครูผู้ช่วยฟรีวันละ 15 ข้อบน KruRank คลังข้อสอบ 1,920 ข้อ (19 หมวดเต็ม: ภาค ก 4 วิชา 420 ข้อ + ภาค ข 100 ข้อ + 14 วิชาเอก 1,400 ข้อ) เฉลยเจาะลึก 4 มิติ + ห้องสอบจำลอง OMR 2B จับเวลาจริง โดยครูอ้น (AiAon Tech)",
  keywords: [
    "สอบครูผู้ช่วย",
    "KruRank",
    "สนามซ้อมสอบครูผู้ช่วย",
    "ข้อสอบครูผู้ช่วย 14 วิชาเอก",
    "ซ้อมสอบครูผู้ช่วยฟรี",
    "ห้องสอบจำลอง OMR 2B",
    "เพลงช่วยจำกฎหมายการศึกษา",
    "ติวสอบครูผู้ช่วย",
    "ครูอ้น",
  ],
  openGraph: {
    title: "KruRank — สนามซ้อมสอบครูผู้ช่วย 1,920 ข้อ (ครบ ภาค ก + ภาค ข + 14 วิชาเอก)",
    description:
      "ซ้อมฟรีวันละ 15 ข้อ + เฉลย 4 มิติชี้จุดหลอกทุกข้อ + ห้องสอบจำลอง OMR 2B จับเวลาจริง + ลองฟรีวิชาเอกละ 5 ข้อ (ไม่ต้องโหลดแอป) พร้อม KruRank PRO 199 ฿ และช่อง Telegram @krurank_free",
    type: "website",
  },
};

export default function TeacherPrepPage() {
  return (
    <>
      <TeacherPrepView />
      <Systems20ShowcaseSection
        pagePath="/teacher-prep"
        sectionTitle="ชุดระบบช่วยสอน, สไลด์ ว.PA & เครื่องมือครูมืออาชีพ (DIY / VIP Setup)"
      />
    </>
  );
}
