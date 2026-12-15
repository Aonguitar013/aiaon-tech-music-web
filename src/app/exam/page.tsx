import type { Metadata } from "next";
import { OmrExamRoomClient } from "@/components/exam/OmrExamRoomClient";
import "./exam-omr.css";

export const metadata: Metadata = {
  title: "ห้องสอบออนไลน์ OMR 2B เสมือนจริง | AiAon Tech",
  description:
    "ระบบห้องสอบออนไลน์กระดาษคำตอบ OMR 2B เสมือนจริง สำหรับโรงเรียนและครูผู้สอน พร้อมระบบสลับข้อ-ช้อยส์ ลายน้ำ และ Focus Guard ตรวจจับการสลับจอ",
};

export default function ExamOmrPage() {
  return <OmrExamRoomClient />;
}
