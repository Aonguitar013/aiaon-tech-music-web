import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OmrExamRoomClient } from "@/components/exam/OmrExamRoomClient";
import { getOmrExamMeta, OMR_EXAM_CATALOG } from "@/data/omrDemoExam";
import "../exam-omr.css";

export function generateStaticParams() {
  return Object.keys(OMR_EXAM_CATALOG).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const examMeta = getOmrExamMeta(slug);
  if (!examMeta) {
    return {
      title: "ไม่พบห้องสอบ | AiAon Tech",
    };
  }
  return {
    title: `${examMeta.examCode} — ห้องสอบออนไลน์ OMR 2B | AiAon Tech`,
    description: `${examMeta.title} ${examMeta.subject} ${examMeta.gradeLevel} ${examMeta.schoolName} พร้อมระบบ Focus Guard ตรวจจับการออกจากหน้าจอ`,
  };
}

export default async function ExamBySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const examMeta = getOmrExamMeta(slug);
  if (!examMeta) {
    notFound();
  }

  return <OmrExamRoomClient examMeta={examMeta} />;
}
