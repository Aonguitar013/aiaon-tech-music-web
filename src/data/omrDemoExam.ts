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
}

/** Public Cover Sheet metadata ONLY — zero questions, zero answers, zero passcodes! */
export const DEMO_OMR_EXAM: OmrExamMeta = {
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
};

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
