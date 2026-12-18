export type ChoiceKey = "A" | "B" | "C" | "D";

export const THAI_CHOICE_LABELS: Record<ChoiceKey, string> = {
  A: "ก",
  B: "ข",
  C: "ค",
  D: "ง",
};

export interface OmrQuestionChoice {
  id: string;
  text: string;
}

export interface OmrQuestion {
  id: string;
  topic: string;
  prompt: string;
  choices: OmrQuestionChoice[];
  correctChoiceId: string;
  explanation: string;
}

/** Public question shape sent to client after passcode verification (ZERO answer keys!) */
export interface PublicOmrQuestion {
  id: string;
  topic: string;
  prompt: string;
  choices: OmrQuestionChoice[];
}

export interface OmrExamMeta {
  examSlug: string;
  examCode: string;
  title: string;
  department: string;
  subject: string;
  gradeLevel: string;
  teacherName: string;
  schoolName: string;
  questionCount: number;
  durationMinutes: number;
  totalPoints: number;
  maxStrikes: number;
  showAnswersAfterSubmit: boolean;
  confirmationMessage: string;
  classroomOptions: string[];
  storageKey: string;
  part1Description: string;
  part2Description: string;
}

export const CLASSROOM_OPTIONS = [
  "ม.3/1",
  "ม.3/2",
  "ม.3/3",
  "ม.3/4",
  "ม.3/5",
  "ม.3/6",
  "ม.3/7",
  "ม.3/8",
  "ม.3/9",
  "ม.3/10",
  "ม.3/11",
  "ม.3/12",
  "ม.3/13",
  "ม.3/14",
];

/** Public Cover Sheet metadata ONLY — zero questions, zero answers, zero passcodes! */
export const DEMO_OMR_EXAM: OmrExamMeta = {
  examSlug: "m3-music",
  examCode: "ศ23102 • กลางภาค 2/2569",
  title: "แบบทดสอบวัดผลกลางภาคเรียนที่ 2/2569",
  department: "กลุ่มสาระการเรียนรู้ศิลปะ (สาระดนตรี)",
  subject: "รายวิชา ศ23102 ดนตรีสากล",
  gradeLevel: "ระดับชั้นมัธยมศึกษาปีที่ 3 (ม.3/1 – ม.3/14)",
  teacherName: "ครูจิรวัฒน์ เดชเส้ง",
  schoolName: "โรงเรียนหาดใหญ่วิทยาลัย",
  questionCount: 20,
  durationMinutes: 20,
  totalPoints: 20,
  maxStrikes: 3,
  showAnswersAfterSubmit: false,
  confirmationMessage:
    "ระบบได้รับคำตอบข้อสอบกลางภาค ศ 23102 ของนักเรียนเรียบร้อยแล้ว กรุณาวางโทรศัพท์ลงแล้วนั่งรอเงียบ ๆ ไม่รบกวนเพื่อนที่กำลังสอบ",
  classroomOptions: CLASSROOM_OPTIONS,
  storageKey: "aiaon_omr_session_sh23102",
  part1Description: "ตอนที่ 1 องค์ประกอบดนตรีสากล (10 ข้อ)",
  part2Description: "ตอนที่ 2 โครงสร้างบทเพลง (10 ข้อ)",
};

/** M.2/10 Talent Music 4 + IS2 Combined Midterm Exam (I22202 10 pts + ศ22250 10 pts) */
export const M2_TALENT_OMR_EXAM: OmrExamMeta = {
  examSlug: "m2-talent",
  examCode: "I22202 & ศ22250 • กลางภาค 2/2569",
  title: "แบบทดสอบวัดผลกลางภาคเรียนที่ 2/2569",
  department: "กลุ่มสาระการเรียนรู้ศิลปะ (สาระดนตรีสากล & IS2)",
  subject: "รายวิชา I22202 (IS2) & ศ22250 ดนตรีสากลเพิ่มเติม (Talent 4)",
  gradeLevel: "ระดับชั้นมัธยมศึกษาปีที่ 2/10 (วงโฟลคซอง)",
  teacherName: "ครูจิรวัฒน์ เดชเส้ง",
  schoolName: "โรงเรียนหาดใหญ่วิทยาลัย",
  questionCount: 20,
  durationMinutes: 30,
  totalPoints: 20,
  maxStrikes: 3,
  showAnswersAfterSubmit: false,
  confirmationMessage:
    "ระบบได้รับคำตอบข้อสอบกลางภาค I22202 (IS2) & ศ22250 (Talent 4) ของนักเรียนเรียบร้อยแล้ว กรุณาวางโทรศัพท์ลงแล้วนั่งรอเงียบ ๆ ไม่รบกวนเพื่อนที่กำลังสอบ",
  classroomOptions: ["ม.2/10"],
  storageKey: "aiaon_omr_session_m2_talent_2569",
  part1Description: "ตอนที่ 1 รายวิชา I22202 การสื่อสารและการนำเสนอ (10 ข้อ)",
  part2Description: "ตอนที่ 2 รายวิชา ศ22250 ดนตรีสากลเพิ่มเติม โฟลคซอง (10 ข้อ)",
};

export const OMR_EXAM_CATALOG: Record<string, OmrExamMeta> = {
  "m3-music": DEMO_OMR_EXAM,
  "m2-talent": M2_TALENT_OMR_EXAM,
};

export function getOmrExamMeta(examSlug?: string): OmrExamMeta | null {
  if (!examSlug) return DEMO_OMR_EXAM;
  const normalized = examSlug.trim().toLowerCase();
  return OMR_EXAM_CATALOG[normalized] ?? null;
}
