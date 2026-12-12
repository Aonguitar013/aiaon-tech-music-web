// Data-Driven Configuration for OmsinPro (Government Savings Bank — ธนาคารออมสิน Exam Arena)
// Single Source of Truth for Position Tracks, Exam Regions, Pass Criteria, Mock Specs, Divisions, and PRO Plans.

export interface OmsinProTrack {
  id: string;
  label: string;
  shortLabel: string;
  examples: string;
}

export const OMSINPRO_TRACKS: readonly OmsinProTrack[] = [
  {
    id: "operations",
    label: "ลูกจ้างปฏิบัติการ / พนักงานธนาคาร",
    shortLabel: "ปฏิบัติการสาขา",
    examples: "บริการหน้าเคาน์เตอร์, ฝาก-ถอน-สลากออมสิน, ให้คำแนะนำผลิตภัณฑ์สาขา",
  },
  {
    id: "business_dev",
    label: "พนักงานพัฒนาธุรกิจ / การตลาด",
    shortLabel: "พัฒนาธุรกิจ",
    examples: "ดูแลลูกค้าสินเชื่อฐานราก, SMEs, ส่งเสริมการออมและเครือข่ายชุมชน",
  },
  {
    id: "credit_finance",
    label: "นักวิเคราะห์สินเชื่อ / การเงินการบัญชี",
    shortLabel: "สินเชื่อและการเงิน",
    examples: "วิเคราะห์งบการเงิน, ประเมินความเสี่ยงสินเชื่อ, บริหารพอร์ตและงบประมาณ",
  },
  {
    id: "digital_it",
    label: "พนักงานเทคโนโลยีสารสนเทศ / ดิจิทัลแบงกิ้ง",
    shortLabel: "ไอทีและดิจิทัล",
    examples: "พัฒนาระบบ MyMo, ความมั่นคงปลอดภัยไซเบอร์, วิเคราะห์ข้อมูลทางการเงิน",
  },
] as const;

export const OMSINPRO_AREAS = [
  "กรุงเทพมหานคร / สำนักงานใหญ่",
  "ปริมณฑล (นนทบุรี ปทุมธานี สมุทรปราการ)",
  "ภาคกลาง",
  "ภาคตะวันออก",
  "ภาคตะวันตก",
  "ภาคเหนือ",
  "ภาคตะวันออกเฉียงเหนือ",
  "ภาคใต้",
] as const;

export type OmsinProArea = (typeof OMSINPRO_AREAS)[number];

/**
 * OmsinPro Exam Pass Criteria:
 * Combined score across all 4 core categories >= 60% (>= 60 / 100 in Full Mock).
 */
export const OMSINPRO_PASS_CRITERIA = {
  minTotalPercent: 60,
  totalQuestions: 100,
  durationMinutes: 120,
  perSubjectCutoff: false,
  summary: "คะแนนรวมทั้ง 4 หมวดวิชาไม่ต่ำกว่า 60% (เตรียมพร้อมสอบข้อเขียนธนาคารออมสิน)",
} as const;

export const OMSINPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนามออมสิน",
    totalQuestions: 20,
    durationMinutes: 25,
    requiresPro: false,
    distribution: {
      "ความรู้ธนาคารออมสิน การเงินการธนาคาร & กฎหมายที่เกี่ยวข้อง": 6,
      "ความสามารถทั่วไป & คณิตศาสตร์การเงิน": 5,
      "ภาษาอังกฤษเพื่อการสื่อสารและงานธนาคาร": 5,
      "ดิจิทัล ไอที เศรษฐกิจ & การบริการลูกค้า Service Mind": 4,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนามสอบออมสินจริง (OMR 2B)",
    totalQuestions: 100,
    durationMinutes: 120,
    requiresPro: true,
    distribution: {
      "ความรู้ธนาคารออมสิน การเงินการธนาคาร & กฎหมายที่เกี่ยวข้อง": 30,
      "ความสามารถทั่วไป & คณิตศาสตร์การเงิน": 25,
      "ภาษาอังกฤษเพื่อการสื่อสารและงานธนาคาร": 25,
      "ดิจิทัล ไอที เศรษฐกิจ & การบริการลูกค้า Service Mind": 20,
    },
  },
} as const;

export interface OmsinProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const OMSINPRO_DIVISIONS: readonly OmsinProDivision[] = [
  { div: 5, tier: "Bronze", title: "ผู้สมัครสอบออมสิน", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "ว่าที่พนักงานออมสิน", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "นักการเงินชำนาญการ", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "ผู้จัดการสาขาตัวจริง", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "ผู้อำนวยการเขตออมสิน", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): OmsinProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = OMSINPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= OMSINPRO_DIVISIONS[i].minRp) {
      return OMSINPRO_DIVISIONS[i];
    }
  }
  return OMSINPRO_DIVISIONS[0];
}

export interface OmsinProPlan {
  id: "pro_149" | "pro_299" | "pro_499";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const OMSINPRO_PRO_PLANS: readonly OmsinProPlan[] = [
  { id: "pro_149", label: "PRO 30 วัน", priceThb: 149, days: 30, cardTier: "jade" },
  { id: "pro_299", label: "PRO 90 วัน", priceThb: 299, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_499", label: "PRO 365 วัน", priceThb: 499, days: 365, cardTier: "gold" },
] as const;

export function getProPlanById(planId: string): OmsinProPlan | undefined {
  return OMSINPRO_PRO_PLANS.find((p) => p.id === planId);
}

export function evaluateOmsinProPass(correctCount: number, totalCount: number) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  return {
    passed: percent >= OMSINPRO_PASS_CRITERIA.minTotalPercent,
    percent,
    minPercent: OMSINPRO_PASS_CRITERIA.minTotalPercent,
    criteriaNote: OMSINPRO_PASS_CRITERIA.summary,
  };
}
