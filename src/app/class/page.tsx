import type { Metadata } from "next";
import { YwClassroomClient } from "@/components/class/YwClassroomClient";
import "../exam/exam-omr.css";

export const metadata: Metadata = {
  title: "ห้องเรียนดนตรี ญ.ว. — ครูจิรวัฒน์ เดชเส้ง | AiAon Tech",
  description:
    "ศูนย์รวมห้องสอบออนไลน์ OMR 2B, ชีตสรุป-ใบงาน, ตรวจสอบคะแนนเก็บ และห้องฝึกฟังดนตรี สำหรับนักเรียนโรงเรียนหาดใหญ่วิทยาลัย",
};

export default function YwClassroomPage() {
  return <YwClassroomClient />;
}
