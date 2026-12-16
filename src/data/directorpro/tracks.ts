// Data-Driven Configuration for DirectorPro (School Director / Deputy Director OBEC — ก.ค.ศ. Exam Arena)
// Single Source of Truth for Candidate Tracks, OBEC Regions, Pass Criteria (>=60%), Mock Specs, Divisions, and PRO Plans (Tier B).

export interface DirectorProTrack {
  id: string;
  label: string;
  shortLabel: string;
  examples: string;
}

export const DIRECTORPRO_TRACKS: readonly DirectorProTrack[] = [
  {
    id: "deputy_director",
    label: "รองผู้อำนวยการสถานศึกษา (สพป./สพม.)",
    shortLabel: "รอง ผอ. สถานศึกษา",
    examples: "เตรียมสอบคัดเลือกตำแหน่งรองผู้อำนวยการสถานศึกษา สังกัด สพป. และ สพม. ทั่วประเทศ",
  },
  {
    id: "school_director",
    label: "ผู้อำนวยการสถานศึกษา (สพป./สพม.)",
    shortLabel: "ผอ. สถานศึกษา",
    examples: "เตรียมสอบคัดเลือกตำแหน่งผู้อำนวยการสถานศึกษา สังกัด สพป. และ สพม. ทั่วประเทศ",
  },
  {
    id: "special_edu_admin",
    label: "ผู้บริหารสถานศึกษา สศศ. / สงเคราะห์",
    shortLabel: "ผู้บริหาร สศศ.",
    examples: "รอง ผอ. และ ผอ. สถานศึกษาสังกัดสำนักบริหารงานการศึกษาพิเศษ / โรงเรียนศึกษาสงเคราะห์",
  },
  {
    id: "senior_teacher_prep",
    label: "ครู คศ.2–คศ.3 เตรียมขึ้นสายบริหาร",
    shortLabel: "เตรียมสอบสายบริหาร",
    examples: "ข้าราชการครูที่มีคุณสมบัติพร้อมวางแผนสอบเข้าสู่ตำแหน่งผู้บริหารสถานศึกษา สพฐ.",
  },
] as const;

export const DIRECTORPRO_AREAS = [
  "ภาคกลางและกรุงเทพมหานคร",
  "ภาคเหนือ (สพป./สพม. ภาคเหนือ)",
  "ภาคตะวันออกเฉียงเหนือ (อีสาน)",
  "ภาคใต้ (สพป./สพม. ภาคใต้)",
  "ภาคตะวันออกและภาคตะวันตก",
  "สำนักบริหารงานการศึกษาพิเศษ (สศศ.)",
] as const;

export type DirectorProArea = (typeof DIRECTORPRO_AREAS)[number];

/**
 * DirectorPro Official OBEC / ก.ค.ศ. Pass Criteria:
 * Combined score across all 4 categories >= 60% (>= 60 / 100 in Full Mock 120 minutes).
 */
export const DIRECTORPRO_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 100,
  durationMinutes: 120,
  perSubjectCutoff: false,
  summary:
    "เกณฑ์ผ่าน ก.ค.ศ. สพฐ.: คะแนนรวมทั้ง 4 หมวด ≥ 60% (≥ 60/100 ข้อ ในสนาม Full Mock 120 นาที)",
} as const;

export const DIRECTORPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนามผู้บริหารสถานศึกษา",
    totalQuestions: 20,
    durationMinutes: 25,
    requiresPro: false,
    distribution: {
      "กฎหมาย & ระเบียบการบริหารสถานศึกษา": 6,
      "การบริหารงาน 4 ฝ่ายของสถานศึกษา": 6,
      "ภาวะผู้นำ นโยบาย สพฐ. & การบริหารสมัยใหม่": 4,
      "กรณีศึกษา & การตัดสินใจผู้บริหารสถานศึกษา": 4,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนามสอบผู้บริหาร สพฐ. จริง (100 ข้อ / 120 นาที)",
    totalQuestions: 100,
    durationMinutes: 120,
    requiresPro: true,
    distribution: {
      "กฎหมาย & ระเบียบการบริหารสถานศึกษา": 30,
      "การบริหารงาน 4 ฝ่ายของสถานศึกษา": 30,
      "ภาวะผู้นำ นโยบาย สพฐ. & การบริหารสมัยใหม่": 20,
      "กรณีศึกษา & การตัดสินใจผู้บริหารสถานศึกษา": 20,
    },
  },
} as const;

export interface DirectorProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const DIRECTORPRO_DIVISIONS: readonly DirectorProDivision[] = [
  { div: 5, tier: "Bronze", title: "ว่าที่ผู้บริหารสถานศึกษา", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "รอง ผอ. ชำนาญการ", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "รอง ผอ. ชำนาญการพิเศษ", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "ผู้อำนวยการสถานศึกษา", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "ผอ.เชี่ยวชาญ สพฐ.", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): DirectorProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = DIRECTORPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= DIRECTORPRO_DIVISIONS[i].minRp) {
      return DIRECTORPRO_DIVISIONS[i];
    }
  }
  return DIRECTORPRO_DIVISIONS[0];
}

export interface DirectorProPlan {
  id: "pro_99" | "pro_199" | "pro_399";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const DIRECTORPRO_PRO_PLANS: readonly DirectorProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

export function getProPlanById(planId: string): DirectorProPlan | undefined {
  const direct = DIRECTORPRO_PRO_PLANS.find((p) => p.id === planId);
  if (direct) return direct;
  if (planId === "pro_149") return DIRECTORPRO_PRO_PLANS[0];
  if (planId === "pro_299") return DIRECTORPRO_PRO_PLANS[1];
  if (planId === "pro_499") return DIRECTORPRO_PRO_PLANS[2];
  return undefined;
}

export function evaluateDirectorProPass(
  correctCount: number,
  totalCount: number
) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  const passed = percent >= DIRECTORPRO_PASS_CRITERIA.minTotalPercent;

  return {
    passed,
    overallPassed: passed,
    percent,
    minPercent: DIRECTORPRO_PASS_CRITERIA.minTotalPercent,
    failReason: passed
      ? null
      : `คะแนนรวมได้ ${percent}% (ต่ำกว่าเกณฑ์ผ่าน ก.ค.ศ. สพฐ. 60%)`,
    criteriaNote: DIRECTORPRO_PASS_CRITERIA.summary,
  };
}
