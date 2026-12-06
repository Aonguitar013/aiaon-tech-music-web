// SERVER-ONLY KruRank Major Add-on Catalog (Pay-Per-Major Architecture)
// Adding a new major later: add its questions to questions.ts + 1 entry here.

import { KRU_QUESTIONS, type KruQuestion } from "@/data/krurank/questions";

export type MajorAddonKey = "music" | "early" | "thai" | "math" | "comp";

export interface MajorAddonSpec {
  key: MajorAddonKey;
  categoryName: string;
  label: string;
  shortLabel: string;
  icon: string;
  priceRegular: number;
  pricePro: number;
  freeTrialCount: number;
  ready: boolean;
  description: string;
}

export const MAJOR_ADDON_CATALOG: readonly MajorAddonSpec[] = [
  {
    key: "music",
    categoryName: "เอกดนตรีสากล",
    label: "🎵 วิชาเอกดนตรีสากล",
    shortLabel: "ดนตรีสากล",
    icon: "🎵",
    priceRegular: 149,
    pricePro: 99,
    freeTrialCount: 5,
    ready: true,
    description: "ทฤษฎีดนตรีสากล, โสตทักษะ, ประวัติศาสตร์ดนตรี, เครื่องดนตรี และการสอนดนตรี",
  },
  {
    key: "early",
    categoryName: "เอกปฐมวัย",
    label: "🧸 วิชาเอกปฐมวัย",
    shortLabel: "ปฐมวัย",
    icon: "🧸",
    priceRegular: 149,
    pricePro: 99,
    freeTrialCount: 5,
    ready: true,
    description: "หลักสูตรการศึกษาปฐมวัย 2560, พัฒนาการเด็ก 4 ด้าน และการจัดประสบการณ์เรียนรู้",
  },
  {
    key: "thai",
    categoryName: "เอกภาษาไทย",
    label: "📖 วิชาเอกภาษาไทย",
    shortLabel: "ภาษาไทย",
    icon: "📖",
    priceRegular: 149,
    pricePro: 99,
    freeTrialCount: 5,
    ready: true,
    description: "หลักภาษาไทย, ฉันทลักษณ์, วรรณคดี, การใช้ภาษา และแนวข้อสอบดักจุดหลอก",
  },
  {
    key: "math",
    categoryName: "เอกคณิตศาสตร์",
    label: "📐 วิชาเอกคณิตศาสตร์",
    shortLabel: "คณิตศาสตร์",
    icon: "📐",
    priceRegular: 149,
    pricePro: 99,
    freeTrialCount: 5,
    ready: true,
    description: "จำนวนและพีชคณิต, เรขาคณิต, สถิติและความน่าจะเป็น และหลักการสอนคณิตฯ",
  },
  {
    key: "comp",
    categoryName: "เอกคอมพิวเตอร์",
    label: "💻 วิชาเอกคอมพิวเตอร์",
    shortLabel: "คอมพิวเตอร์",
    icon: "💻",
    priceRegular: 149,
    pricePro: 99,
    freeTrialCount: 5,
    ready: true,
    description: "วิทยาการคำนวณ, โครงสร้างข้อมูล, เครือข่ายคอมพิวเตอร์, AI และความปลอดภัยไซเบอร์",
  },
] as const;

export function getMajorSpecByKey(key: string): MajorAddonSpec | undefined {
  return MAJOR_ADDON_CATALOG.find((m) => m.key === key && m.ready);
}

export function getMajorSpecByCategory(categoryName: string): MajorAddonSpec | undefined {
  return MAJOR_ADDON_CATALOG.find((m) => m.categoryName === categoryName && m.ready);
}

export function getMajorQuestions(key: MajorAddonKey): KruQuestion[] {
  const spec = getMajorSpecByKey(key);
  if (!spec) return [];
  return KRU_QUESTIONS.filter((q) => q.category === spec.categoryName);
}

export function isMajorFreeTrialQuestion(q: KruQuestion): boolean {
  const spec = getMajorSpecByCategory(q.category);
  if (!spec) return false;
  const qs = getMajorQuestions(spec.key);
  const idx = qs.findIndex((item) => item.id === q.id);
  return idx >= 0 && idx < spec.freeTrialCount;
}

export function extractUnlockedMajors(statsJson: unknown): MajorAddonKey[] {
  if (!statsJson || typeof statsJson !== "object") return [];
  const raw = (statsJson as { unlocked_majors?: unknown }).unlocked_majors;
  if (!Array.isArray(raw)) return [];
  const validKeys = new Set<string>(MAJOR_ADDON_CATALOG.map((m) => m.key));
  return Array.from(
    new Set(raw.filter((x): x is MajorAddonKey => typeof x === "string" && validKeys.has(x)))
  );
}

export function getPublicMajorsSummary() {
  return MAJOR_ADDON_CATALOG.filter((m) => m.ready).map((m) => {
    const total = getMajorQuestions(m.key).length;
    return {
      key: m.key,
      label: m.label,
      shortLabel: m.shortLabel,
      icon: m.icon,
      priceRegular: m.priceRegular,
      pricePro: m.pricePro,
      freeTrialCount: Math.min(m.freeTrialCount, total),
      totalQuestions: total,
      description: m.description,
    };
  });
}
