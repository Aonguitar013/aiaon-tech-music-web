// Data-Driven Configuration for PolicePro (สนามซ้อมสอบนายสิบตำรวจ นสต.)
// Single Source of Truth for 4 Police Tracks, 6 Subjects, Pass Criteria (60%), Mock Specs, Divisions, and PRO Plans.

export interface PoliceProTrack {
  id: string;
  label: string;
  shortLabel: string;
  examples: string;
}

export const POLICEPRO_TRACKS: readonly PoliceProTrack[] = [
  {
    id: "patrol",
    label: "สายปราบปราม",
    shortLabel: "สายปราบปราม",
    examples: "ผบ.หมู่ (ป.) ป้องกันปราบปราม, งานสายตรวจและจราจร",
  },
  {
    id: "admin",
    label: "สายอำนวยการ",
    shortLabel: "สายอำนวยการ",
    examples: "ผบ.หมู่ (อก.) ธุรการ, สนับสนุน, การเงินและพัสดุ",
  },
  {
    id: "forensic",
    label: "สายพิสูจน์หลักฐาน",
    shortLabel: "สายพิสูจน์หลักฐาน",
    examples: "ผบ.หมู่ (พฐ.) สำนักงานพิสูจน์หลักฐานตำรวจ",
  },
  {
    id: "bpd",
    label: "ตชด.",
    shortLabel: "ตชด.",
    examples: "กองบัญชาการตำรวจตระเวนชายแดน",
  },
] as const;

export const POLICEPRO_AREAS = [
  "บช.น. (นครบาล)",
  "ภ.1 (ภาคกลาง)",
  "ภ.2 (ภาคตะวันออก)",
  "ภ.3 (อีสานล่าง)",
  "ภ.4 (อีสานบน)",
  "ภ.5 (ภาคเหนือบน)",
  "ภ.6 (ภาคเหนือล่าง)",
  "ภ.7 (ภาคตะวันตก)",
  "ภ.8 (ภาคใต้บน)",
  "ภ.9 (ภาคใต้ล่าง)",
  "บช.ก. / ตชด. / สพฐ.ตร.",
] as const;

export type PoliceProArea = (typeof POLICEPRO_AREAS)[number];

/**
 * Official Police NST (นสต.) Pass Criteria:
 * Combined score across all 6 subjects must be >= 60%.
 */
export const POLICEPRO_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 150,
  durationMinutes: 180,
  perSubjectCutoff: false,
  summary: "คะแนนรวมทั้ง 6 วิชาไม่ต่ำกว่า 60% ตามเกณฑ์สอบนายสิบตำรวจ (นสต.)",
} as const;

export const POLICEPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนาม นสต.",
    totalQuestions: 20,
    durationMinutes: 25,
    requiresPro: false,
    distribution: {
      "ความสามารถทั่วไป": 4,
      "ภาษาไทย": 3,
      "ภาษาอังกฤษ": 3,
      "คอมพิวเตอร์และไอที": 3,
      "สังคมและจริยธรรม": 3,
      "กฎหมายและ พ.ร.บ.ตำรวจ": 4,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนาม นสต. จริง (OMR 2B)",
    totalQuestions: 150,
    durationMinutes: 180,
    requiresPro: true,
    distribution: {
      "ความสามารถทั่วไป": 25,
      "ภาษาไทย": 25,
      "ภาษาอังกฤษ": 25,
      "คอมพิวเตอร์และไอที": 25,
      "สังคมและจริยธรรม": 25,
      "กฎหมายและ พ.ร.บ.ตำรวจ": 25,
    },
  },
} as const;

export interface PoliceProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const POLICEPRO_DIVISIONS: readonly PoliceProDivision[] = [
  { div: 5, tier: "Bronze", title: "นสต. ฝึกหัด", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "สิบตำรวจตรี", minRp: 100, badge: "🥈" },
  { div: 3, tier: "Gold", title: "สิบตำรวจโท", minRp: 250, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "สิบตำรวจเอก", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "มือปราบ Rank S", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): PoliceProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = POLICEPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= POLICEPRO_DIVISIONS[i].minRp) {
      return POLICEPRO_DIVISIONS[i];
    }
  }
  return POLICEPRO_DIVISIONS[0];
}

export interface PoliceProPlan {
  id: "pro_99" | "pro_199" | "pro_399";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const POLICEPRO_PRO_PLANS: readonly PoliceProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

export function getProPlanById(planId: string): PoliceProPlan | undefined {
  return POLICEPRO_PRO_PLANS.find((p) => p.id === planId);
}

export function evaluatePoliceProPass(correctCount: number, totalCount: number) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  return {
    passed: percent >= POLICEPRO_PASS_CRITERIA.minTotalPercent,
    percent,
    minPercent: POLICEPRO_PASS_CRITERIA.minTotalPercent,
    criteriaNote: POLICEPRO_PASS_CRITERIA.summary,
  };
}
