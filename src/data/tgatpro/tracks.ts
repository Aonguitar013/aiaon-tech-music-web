// Data-Driven Configuration for TGATPro (TGAT 1-2-3 TCAS University Admission Exam Arena)
// Single Source of Truth for Target Faculties, TCAS Cohorts (DEK69/70/71), Score Targets, Mock Specs (100 Qs / 90 min), Divisions, and PRO Plans (99 / 199 / 399 THB).

export interface TGATProTrack {
  id: string;
  label: string;
  shortLabel: string;
  targetScore: number;
  examples: string;
}

export const TGATPRO_TRACKS: readonly TGATProTrack[] = [
  {
    id: "medicine_health",
    label: "แพทยศาสตร์ / ทันตแพทย์ / เภสัชศาสตร์",
    shortLabel: "สายแพทย์-สุขภาพ",
    targetScore: 75,
    examples: "กสพท. • แพทยศาสตร์ • ทันตแพทยศาสตร์ • เภสัชศาสตร์ • สัตวแพทยศาสตร์ (เป้า TGAT รวม ≥ 75/100)",
  },
  {
    id: "business_econ",
    label: "บัญชี / บริหารธุรกิจ / เศรษฐศาสตร์",
    shortLabel: "บัญชี-บริหาร-ศศ.",
    targetScore: 70,
    examples: "พาณิชยศาสตร์และการบัญชี • บริหารธุรกิจ • เศรษฐศาสตร์ • การตลาด (เป้า TGAT รวม ≥ 70/100)",
  },
  {
    id: "arts_comm",
    label: "นิเทศศาสตร์ / อักษรศาสตร์ / มนุษยศาสตร์",
    shortLabel: "นิเทศ-อักษร-ศิลปศาสตร์",
    targetScore: 70,
    examples: "นิเทศศาสตร์ • วารสารศาสตร์ • อักษรศาสตร์ • ศิลปศาสตร์ • จิตวิทยา (เป้า TGAT รวม ≥ 70/100)",
  },
  {
    id: "engineering_cs",
    label: "วิศวกรรมศาสตร์ / วิทยาการคอมพิวเตอร์",
    shortLabel: "วิศวะ-คอมพ์-วิทย์",
    targetScore: 65,
    examples: "วิศวกรรมศาสตร์ • วิทยาการคอมพิวเตอร์ • เทคโนโลยีสารสนเทศ • วิทยาศาสตร์ (เป้า TGAT รวม ≥ 65/100)",
  },
  {
    id: "law_polsci",
    label: "นิติศาสตร์ / รัฐศาสตร์ / สังคมศาสตร์",
    shortLabel: "นิติ-รัฐศาสตร์",
    targetScore: 65,
    examples: "นิติศาสตร์ • รัฐศาสตร์ • สังคมวิทยาและมานุษยวิทยา • สังคมสงเคราะห์ (เป้า TGAT รวม ≥ 65/100)",
  },
  {
    id: "edu_nursing",
    label: "ครุศาสตร์ / ศึกษาศาสตร์ / พยาบาลศาสตร์",
    shortLabel: "ครุ-ศึกษา-พยาบาล",
    targetScore: 60,
    examples: "ครุศาสตร์ • ศึกษาศาสตร์ • พยาบาลศาสตร์ • สหเวชศาสตร์ • สาธารณสุข (เป้า TGAT รวม ≥ 60/100)",
  },
] as const;

export const TGATPRO_AREAS = [
  "DEK69 (ม.6 / ซิ่ว)",
  "DEK70 (ม.5 เตรียมล่วงหน้า)",
  "DEK71 (ม.4 ปูพื้นฐาน TCAS)",
  "DEK72+ / ผู้สนใจสอบ TCAS",
] as const;

export type TGATProArea = (typeof TGATPRO_AREAS)[number];

/**
 * TGATPro Official TCAS Scoring Spec:
 * Full Mock = 100 questions / 90 minutes (TGAT1 35 / TGAT2 35 / TGAT3 30).
 * Scored out of 100 overall + 3 separate part scores (each out of 100) compared against target faculty.
 */
export const TGATPRO_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 100,
  durationMinutes: 90,
  perSubjectCutoff: false,
  summary:
    "สนาม Full Mock TGAT 100 ข้อ / 90 นาที (TGAT1 35 • TGAT2 35 • TGAT3 30) คิดคะแนนเต็ม 100 แยก 3 พาร์ท พร้อมเทียบเป้าคณะเป้าหมาย TCAS",
} as const;

export const TGATPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนาม TGAT 1-2-3 (20 ข้อ / 20 นาที)",
    totalQuestions: 20,
    durationMinutes: 20,
    requiresPro: false,
    distribution: {
      "TGAT1 การสื่อสารภาษาอังกฤษ": 7,
      "TGAT2 การคิดอย่างมีเหตุผล": 7,
      "TGAT3 สมรรถนะการทำงาน": 6,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนามสอบ TGAT จริง (100 ข้อ / 90 นาที)",
    totalQuestions: 100,
    durationMinutes: 90,
    requiresPro: true,
    distribution: {
      "TGAT1 การสื่อสารภาษาอังกฤษ": 35,
      "TGAT2 การคิดอย่างมีเหตุผล": 35,
      "TGAT3 สมรรถนะการทำงาน": 30,
    },
  },
} as const;

export interface TGATProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const TGATPRO_DIVISIONS: readonly TGATProDivision[] = [
  { div: 5, tier: "Bronze", title: "เฟรชชี่สายติว TCAS", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "สายสปีด TGAT1-2-3", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "ตัวเต็งรอบ Admission", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "ท็อปคณะในฝัน TCAS", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "แชมป์ TGAT ระดับประเทศ", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): TGATProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = TGATPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= TGATPRO_DIVISIONS[i].minRp) {
      return TGATPRO_DIVISIONS[i];
    }
  }
  return TGATPRO_DIVISIONS[0];
}

export interface TGATProPlan {
  id: "pro_99" | "pro_199" | "pro_399" | "pro_129" | "pro_299" | "pro_499";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const TGATPRO_PRO_PLANS: readonly TGATProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

const LEGACY_PRO_PLANS: readonly TGATProPlan[] = [
  { id: "pro_129", label: "PRO 30 วัน", priceThb: 129, days: 30, cardTier: "jade" },
  { id: "pro_299", label: "PRO 90 วัน", priceThb: 299, days: 90, cardTier: "silver" },
  { id: "pro_499", label: "PRO 365 วัน", priceThb: 499, days: 365, cardTier: "gold" },
] as const;

export function getProPlanById(planId: string): TGATProPlan | undefined {
  return (
    TGATPRO_PRO_PLANS.find((p) => p.id === planId) ||
    LEGACY_PRO_PLANS.find((p) => p.id === planId)
  );
}

export function getTargetScoreForMajor(majorLabel?: string | null): {
  targetScore: number;
  facultyLabel: string;
} {
  if (majorLabel) {
    const matched = TGATPRO_TRACKS.find(
      (t) => t.label === majorLabel || t.id === majorLabel || t.shortLabel === majorLabel
    );
    if (matched) {
      return { targetScore: matched.targetScore, facultyLabel: matched.label };
    }
  }
  return {
    targetScore: TGATPRO_PASS_CRITERIA.minTotalPercent,
    facultyLabel: "เกณฑ์เป้าหมาย TCAS มาตรฐาน",
  };
}

export function evaluateTGATProPass(
  correctCount: number,
  totalCount: number,
  majorLabel?: string | null
) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  const { targetScore, facultyLabel } = getTargetScoreForMajor(majorLabel);
  const passed = percent >= targetScore;

  return {
    passed,
    overallPassed: passed,
    percent,
    scoreOutOf100: percent,
    minPercent: targetScore,
    targetFaculty: facultyLabel,
    failReason: passed
      ? null
      : `คะแนนรวมได้ ${percent}/100 (ยังต่ำกว่าเป้าคณะ ${facultyLabel} ที่ตั้งไว้ ${targetScore}/100)`,
    criteriaNote: TGATPRO_PASS_CRITERIA.summary,
  };
}
