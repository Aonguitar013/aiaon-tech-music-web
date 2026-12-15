// Data-Driven Configuration for KuruPro (Khurusapha Teacher License Exam Arena — วิชาครู 5 มาตรฐาน)
// Single Source of Truth for Candidate Tracks, Passing Criteria (≥ 60%), Mock Specs (5 Options ก-จ), Divisions, and PRO Plans.

export interface KuruProTrack {
  id: string;
  label: string;
  shortLabel: string;
  targetScore: number;
  examples: string;
}

export const KURUPRO_TRACKS: readonly KuruProTrack[] = [
  {
    id: "edu_undergrad",
    label: "นักศึกษาครุศาสตร์ / ศึกษาศาสตร์ (ปี 4–5)",
    shortLabel: "นศ.ครุศาสตร์ ปี 4–5",
    targetScore: 60,
    examples: "เตรียมสอบคว้า B-License รอบแรกก่อนเรียนจบ (เกณฑ์ผ่านคุรุสภา ≥ 60%)",
  },
  {
    id: "grad_dip",
    label: "หลักสูตร ป.บัณฑิต วิชาชีพครู",
    shortLabel: "ป.บัณฑิต วิชาชีพครู",
    targetScore: 60,
    examples: "ผู้เรียน ป.บัณฑิต เตรียมสอบวิชาครู 5 มาตรฐาน คว้า B-License (เกณฑ์ผ่าน ≥ 60%)",
  },
  {
    id: "p_to_b_license",
    label: "ครูอัตราจ้าง / P-License ➔ B-License",
    shortLabel: "อัปเกรด P ➔ B-License",
    targetScore: 60,
    examples: "ผู้ถือ P-License (อายุ 2 ปี) ติวเข้มอัปเกรดเป็น B-License อายุ 5 ปี เพื่อสอบครูผู้ช่วย",
  },
  {
    id: "general_candidate",
    label: "ผู้เตรียมสอบวิชาครูรอบทั่วไป",
    shortLabel: "สอบรอบทั่วไป",
    targetScore: 60,
    examples: "ผู้เตรียมความพร้อมวิชาชีพครู 5 มาตรฐาน + อัตนัย C-A-S-E (เกณฑ์ผ่าน ≥ 60%)",
  },
] as const;

export const KURUPRO_AREAS = [
  "รอบสอบปี 2570 (มุ่งคว้า B-License)",
  "รอบสอบปี 2571 (เตรียมล่วงหน้า)",
  "อัปเกรด P-License ➔ B-License",
  "ทบทวนก่อนลงสนามครูผู้ช่วย (KruRank)",
] as const;

export type KuruProArea = (typeof KURUPRO_AREAS)[number];

export const KURUPRO_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 100,
  durationMinutes: 180,
  perSubjectCutoff: false,
  summary:
    "เกณฑ์ผ่านคุรุสภา ≥ 60% (Full Mock 100 ข้อ / 180 นาที • วิชาครู 1 วิชา 5 มาตรฐาน ปรนัย 5 ตัวเลือก ก–จ • อายุผลสอบ 3 ปี)",
} as const;

export const KURUPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนามวิชาครู 5 มาตรฐาน (20 ข้อ / 25 นาที)",
    totalQuestions: 20,
    durationMinutes: 25,
    requiresPro: false,
    distribution: {
      "M1 บริบทโลกและจรรยาบรรณ": 3,
      "M2 จิตวิทยาและการให้คำปรึกษา": 5,
      "M3 หลักสูตร ศาสตร์การสอน และดิจิทัล": 6,
      "M4 วัดประเมินผลและวิจัยในชั้นเรียน": 4,
      "M5 ประกันคุณภาพการศึกษา (QA)": 2,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนามสอบคุรุสภาจริง (100 ข้อ / 180 นาที)",
    totalQuestions: 100,
    durationMinutes: 180,
    requiresPro: true,
    distribution: {
      "M1 บริบทโลกและจรรยาบรรณ": 14,
      "M2 จิตวิทยาและการให้คำปรึกษา": 25,
      "M3 หลักสูตร ศาสตร์การสอน และดิจิทัล": 27,
      "M4 วัดประเมินผลและวิจัยในชั้นเรียน": 25,
      "M5 ประกันคุณภาพการศึกษา (QA)": 9,
    },
  },
} as const;

export interface KuruProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const KURUPRO_DIVISIONS: readonly KuruProDivision[] = [
  { div: 5, tier: "Bronze", title: "นิสิตฝึกประสบการณ์", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "ว่าที่ครู P-License", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "ตัวเต็ง B-License 60%+", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "ครูนวัตกร 5 มาตรฐาน", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "ยอดครูวิชาชีพคุรุสภา", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): KuruProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = KURUPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= KURUPRO_DIVISIONS[i].minRp) {
      return KURUPRO_DIVISIONS[i];
    }
  }
  return KURUPRO_DIVISIONS[0];
}

export interface KuruProPlan {
  id: "pro_99" | "pro_199" | "pro_399";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const KURUPRO_PRO_PLANS: readonly KuruProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

const LEGACY_PLAN_ALIAS: Record<string, KuruProPlan["id"]> = {
  pro_129: "pro_99",
  pro_299: "pro_199",
  pro_499: "pro_399",
};

export function getProPlanById(planId: string): KuruProPlan | undefined {
  const normalized = LEGACY_PLAN_ALIAS[planId] || planId;
  return KURUPRO_PRO_PLANS.find((p) => p.id === normalized);
}

export function getTargetScoreForMajor(majorLabel?: string | null): {
  targetScore: number;
  facultyLabel: string;
} {
  if (majorLabel) {
    const matched = KURUPRO_TRACKS.find(
      (t) => t.label === majorLabel || t.id === majorLabel || t.shortLabel === majorLabel
    );
    if (matched) {
      return { targetScore: matched.targetScore, facultyLabel: matched.label };
    }
  }
  return {
    targetScore: KURUPRO_PASS_CRITERIA.minTotalPercent,
    facultyLabel: "เกณฑ์ผ่านคุรุสภา (≥ 60%)",
  };
}

export function evaluateKuruProPass(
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
      : `คะแนนรวมได้ ${percent}% (เกณฑ์ผ่านคุรุสภาต้องได้ไม่ต่ำกว่า ${targetScore}%)`,
    criteriaNote: KURUPRO_PASS_CRITERIA.summary,
  };
}
