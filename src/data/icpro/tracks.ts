// Data-Driven Configuration for ICPro (IC License P1 — ก.ล.ต. Exam Arena)
// Single Source of Truth for Candidate Tracks, Exam Centers, Dual-Cutoff Pass Criteria, Mock Specs, Divisions, and PRO Plans (Tier B).

import { ICPRO_ETHICS_CATEGORY } from "./questions";

export interface ICProTrack {
  id: string;
  label: string;
  shortLabel: string;
  examples: string;
}

export const ICPRO_TRACKS: readonly ICProTrack[] = [
  {
    id: "bank_wealth",
    label: "พนักงานธนาคาร / Wealth RM",
    shortLabel: "ธนาคาร / Wealth",
    examples: "เจ้าหน้าที่บริการลูกค้าสาขา, Relationship Manager, แนะนำกองทุนรวมและตราสารหนี้",
  },
  {
    id: "securities_amc",
    label: "เจ้าหน้าที่ บล. / บลจ. (Marketing / IC)",
    shortLabel: "บล. / บลจ.",
    examples: "ผู้แนะนำการลงทุนสายหุ้น-กองทุน, ที่ปรึกษาพอร์ตลูกค้าบุคคลและสถาบัน",
  },
  {
    id: "insurance_fa",
    label: "ตัวแทนประกัน / ที่ปรึกษาการเงิน (FA / Unit-Linked)",
    shortLabel: "ตัวแทน / FA",
    examples: "วางแผนการเงินส่วนบุคคล, แนะนำประกันควบการลงทุนและกองทุนลดหย่อนภาษี",
  },
  {
    id: "student_general",
    label: "นักศึกษาสายการเงิน / บุคคลทั่วไป",
    shortLabel: "นักศึกษา / ทั่วไป",
    examples: "เตรียมสอบ IC Plain (P1) เพื่อสมัครงานสายตลาดทุนหรือเพิ่มความรู้การลงทุน",
  },
] as const;

export const ICPRO_AREAS = [
  "กรุงเทพฯ (SET / AIMC)",
  "ปริมณฑล (นนทบุรี ปทุมธานี สมุทรปราการ)",
  "เชียงใหม่ / ภาคเหนือ",
  "ขอนแก่น / ภาคอีสาน",
  "สงขลา (หาดใหญ่) / ภาคใต้",
  "ชลบุรี / ภาคตะวันออก",
  "สอบออนไลน์ (SEC Online Exam)",
] as const;

export type ICProArea = (typeof ICPRO_AREAS)[number];

/**
 * ICPro Official SEC Dual-Cutoff Pass Criteria (IC Plain / P1):
 * 1) Combined score across all 4 categories >= 70% (>= 70 / 100 in Full Mock)
 * 2) Ethics & SEC Regulation category >= 70% (>= 21 / 30 in Full Mock)
 * Failing Ethics (< 70%) results in immediate FAIL even if total score >= 70%.
 */
export const ICPRO_PASS_CRITERIA = {
  minTotalPercent: 70,
  minEthicsPercent: 70,
  ethicsCategory: ICPRO_ETHICS_CATEGORY,
  totalQuestions: 100,
  durationMinutes: 150,
  perSubjectCutoff: true,
  summary:
    "เกณฑ์ผ่าน ก.ล.ต. (Dual-Cutoff): คะแนนรวม ≥ 70% และ หมวดจรรยาบรรณ & กฎระเบียบ ก.ล.ต. ≥ 70% (ตกจรรยาบรรณ = ไม่ผ่านทันที)",
} as const;

export const ICPRO_MOCK_MODES = {
  mini: {
    id: "mini",
    label: "Mini Mock ทดลองสนาม IC License",
    totalQuestions: 20,
    durationMinutes: 30,
    requiresPro: false,
    distribution: {
      "จรรยาบรรณ & กฎระเบียบ ก.ล.ต.": 6,
      "ตลาดการเงิน เศรษฐศาสตร์ & การวิเคราะห์หลักทรัพย์": 5,
      "ตราสารทุน ตราสารหนี้ & กองทุนรวม": 5,
      "การจัดพอร์ต & กรณีศึกษาหน้างาน IC": 4,
    },
  },
  full: {
    id: "full",
    label: "Full Mock เสมือนสนามสอบ IC Plain (P1) จริง (100 ข้อ / 150 นาที)",
    totalQuestions: 100,
    durationMinutes: 150,
    requiresPro: true,
    distribution: {
      "จรรยาบรรณ & กฎระเบียบ ก.ล.ต.": 30,
      "ตลาดการเงิน เศรษฐศาสตร์ & การวิเคราะห์หลักทรัพย์": 25,
      "ตราสารทุน ตราสารหนี้ & กองทุนรวม": 25,
      "การจัดพอร์ต & กรณีศึกษาหน้างาน IC": 20,
    },
  },
} as const;

export interface ICProDivision {
  div: 5 | 4 | 3 | 2 | 1;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Grandmaster";
  title: string;
  minRp: number;
  badge: string;
}

export const ICPRO_DIVISIONS: readonly ICProDivision[] = [
  { div: 5, tier: "Bronze", title: "ผู้เตรียมสอบ IC P1", minRp: 0, badge: "🥉" },
  { div: 4, tier: "Silver", title: "ว่าที่ผู้แนะนำการลงทุน", minRp: 120, badge: "🥈" },
  { div: 3, tier: "Gold", title: "IC Plain มืออาชีพ", minRp: 260, badge: "🥇" },
  { div: 2, tier: "Platinum", title: "Private Wealth Advisor", minRp: 450, badge: "💎" },
  { div: 1, tier: "Grandmaster", title: "Chief Investment Strategist", minRp: 700, badge: "👑" },
] as const;

export function getDivisionByRp(rp: number): ICProDivision {
  const safeRp = Math.max(0, Math.floor(Number(rp) || 0));
  for (let i = ICPRO_DIVISIONS.length - 1; i >= 0; i--) {
    if (safeRp >= ICPRO_DIVISIONS[i].minRp) {
      return ICPRO_DIVISIONS[i];
    }
  }
  return ICPRO_DIVISIONS[0];
}

export interface ICProPlan {
  id: "pro_99" | "pro_199" | "pro_399";
  label: string;
  priceThb: number;
  days: number;
  cardTier: "jade" | "silver" | "gold";
  highlight?: boolean;
}

export const ICPRO_PRO_PLANS: readonly ICProPlan[] = [
  { id: "pro_99", label: "PRO 30 วัน", priceThb: 99, days: 30, cardTier: "jade" },
  { id: "pro_199", label: "PRO 90 วัน", priceThb: 199, days: 90, cardTier: "silver", highlight: true },
  { id: "pro_399", label: "PRO 365 วัน", priceThb: 399, days: 365, cardTier: "gold" },
] as const;

const LEGACY_PLAN_ALIAS: Record<string, ICProPlan["id"]> = {
  pro_149: "pro_99",
  pro_299: "pro_199",
  pro_499: "pro_399",
  pro_699: "pro_399",
};

export function getProPlanById(planId: string): ICProPlan | undefined {
  const normalized = LEGACY_PLAN_ALIAS[planId] || planId;
  return ICPRO_PRO_PLANS.find((p) => p.id === normalized);
}

export function evaluateICProPass(
  correctCount: number,
  totalCount: number,
  ethicsCorrect?: number,
  ethicsTotal?: number
) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((correctCount / safeTotal) * 1000) / 10;
  const overallPassed = percent >= ICPRO_PASS_CRITERIA.minTotalPercent;

  const hasEthics = typeof ethicsTotal === "number" && ethicsTotal > 0;
  const ethicsPct = hasEthics
    ? Math.round(((ethicsCorrect || 0) / ethicsTotal) * 1000) / 10
    : null;
  const ethicsPassed = hasEthics
    ? (ethicsPct as number) >= ICPRO_PASS_CRITERIA.minEthicsPercent
    : true;

  const passed = overallPassed && ethicsPassed;

  let failReason: string | null = null;
  if (!passed) {
    if (!ethicsPassed && overallPassed) {
      failReason = `คะแนนรวมผ่าน (${percent}%) แต่หมวดจรรยาบรรณ & กฎระเบียบ ก.ล.ต. ได้ ${ethicsPct}% (ต่ำกว่าเกณฑ์ตัดตก 70%)`;
    } else if (!ethicsPassed && !overallPassed) {
      failReason = `คะแนนรวม (${percent}%) และหมวดจรรยาบรรณ ก.ล.ต. (${ethicsPct}%) ต่ำกว่าเกณฑ์ 70%`;
    } else {
      failReason = `คะแนนรวมได้ ${percent}% (ต่ำกว่าเกณฑ์ผ่าน 70%)`;
    }
  }

  return {
    passed,
    overallPassed,
    ethicsPassed,
    percent,
    ethicsPct,
    minPercent: ICPRO_PASS_CRITERIA.minTotalPercent,
    minEthicsPercent: ICPRO_PASS_CRITERIA.minEthicsPercent,
    failReason,
    criteriaNote: ICPRO_PASS_CRITERIA.summary,
  };
}
