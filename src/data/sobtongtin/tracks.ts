// Data-Driven Configuration for SobTongtin (Local Civil Service Exam Arena — กสถ. ภาค ก)
// Single Source of Truth for Position Tracks, 10 Exam Regions, Pass Criteria, Mock Specs, Divisions, and PRO Plans.

export interface SobTongtinTrack {
  id: string;
  label: string;
  shortLabel: string;
  examples: string;
}

export const SOBTONGTIN_TRACKS: readonly SobTongtinTrack[] = [
  {
    id: "general",
    label: "ประเภททั่วไป (ปวช./ปวส.)",
    shortLabel: "ประเภททั่วไป",
    examples: "เจ้าพนักงานธุรการ, เจ้าพนักงานการเงินและบัญชี, นายช่างโยธา",
  },
  {
    id: "academic",
    label: "ประเภทวิชาการ (ปริญญาตรี)",
    shortLabel: "ประเภทวิชาการ",
    examples: "นักวิเคราะห์นโยบายและแผน, นักทรัพยากรบุคคล, นักพัฒนาชุมชน, นักวิชาการเงินและบัญชี",
  },
  {
    id: "local_teacher",
    label: "ครูผู้ช่วย อปท. (สังกัด อปท.)",
    shortLabel: "ครูผู้ช่วย อปท.",
    examples: "ข้าราชการครูและบุคลากรทางการศึกษาองค์กรปกครองส่วนท้องถิ่น (สอบภาค ก ชุดเดียวกัน)",
  },
] as const;

export const SOBTONGTIN_AREAS = [
  "ภาคกลาง เขต 1",
  "ภาคกลาง เขต 2",
  "ภาคกลาง เขต 3",
  "ภาคตะวันออกเฉียงเหนือ เขต 1",
  "ภาคตะวันออกเฉียงเหนือ เขต 2",
  "ภาคตะวันออกเฉียงเหนือ เขต 3",
  "ภาคเหนือ เขต 1",
  "ภาคเหนือ เขต 2",
  "ภาคใต้ เขต 1",
  "ภาคใต้ เขต 2",
] as const;

export type SobTongtinArea = (typeof SOBTONGTIN_AREAS)[number];

/**
 * Official Local Civil Service (กสถ.) Part A Pass Criteria:
 * Combined score across all 4 subjects must be >= 60% (>= 60 / 100).
 * Unlike OCSC Part A, there is NO separate 50% English cutoff.
 */
export const SOBTONGTIN_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 100,
  durationMinutes: 120,
  perSubjectCutoff: false,
  summary: "คะแนนรวมทั้ง 4 หมวดวิชาไม่ต่ำกว่า 60% (ไม่ตัดตกแยกวิชาภาษาอังกฤษ)",
} as const;

export const SOBTONGTIN_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนามท้องถิ่น",
    totalQuestions: 20,
    durationMinutes: 25,
    requiresPro: false,
    distribution: {
      "ภาค ก (กฎหมายท้องถิ่น)": 6,
      "ภาค ก (ความสามารถทั่วไป)": 6,
      "ภาค ก (ภาษาไทย)": 4,
      "ภาค ก (ภาษาอังกฤษ)": 4,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนาม กสถ. จริง (OMR 2B)",
    totalQuestions: 100,
    durationMinutes: 120,
    requiresPro: true,
    distribution: {
      "ภาค ก (กฎหมายท้องถิ่น)": 30,
      "ภาค ก (ความสามารถทั่วไป)": 30,
      "ภาค ก (ภาษาไทย)": 20,
      "ภาค ก (ภาษาอังกฤษ)": 20,
    },
  },
} as const;

export interface SobTongtinDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const SOBTONGTIN_DIVISIONS: readonly SobTongtinDivision[] = [
  { div: 5, tier: "Bronze", title: "ผู้สมัครสอบท้องถิ่น", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "ว่าที่ข้าราชการ อปท.", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "นักปฏิบัติการท้องถิ่น", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "ชำนาญการท้องถิ่น", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "ปลัด อปท. ระดับสูง", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): SobTongtinDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = SOBTONGTIN_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= SOBTONGTIN_DIVISIONS[i].minRp) {
      return SOBTONGTIN_DIVISIONS[i];
    }
  }
  return SOBTONGTIN_DIVISIONS[0];
}

export interface SobTongtinProPlan {
  id: "pro_99" | "pro_199" | "pro_399";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const SOBTONGTIN_PRO_PLANS: readonly SobTongtinProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

export function getProPlanById(planId: string): SobTongtinProPlan | undefined {
  return SOBTONGTIN_PRO_PLANS.find((p) => p.id === planId);
}

export function evaluateSobTongtinPass(correctCount: number, totalCount: number) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  return {
    passed: percent >= SOBTONGTIN_PASS_CRITERIA.minTotalPercent,
    percent,
    minPercent: SOBTONGTIN_PASS_CRITERIA.minTotalPercent,
    criteriaNote: SOBTONGTIN_PASS_CRITERIA.summary,
  };
}
