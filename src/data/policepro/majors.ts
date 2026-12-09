// SERVER-ONLY PolicePro Compatibility Stub (PolicePro includes all 6 NST subjects in PRO)

import { POLICE_QUESTIONS, type PoliceQuestion } from "@/data/policepro/questions";

export type MajorAddonKey = string;

export interface MajorAddonSpec {
  key: string;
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

export const MAJOR_ADDON_CATALOG: readonly MajorAddonSpec[] = [];

export function getMajorSpecByKey(_key: string): MajorAddonSpec | undefined {
  return undefined;
}

export function getMajorSpecByCategory(
  _category: string
): MajorAddonSpec | undefined {
  return undefined;
}

export function getMajorQuestions(_key: string): PoliceQuestion[] {
  return [];
}

export function isMajorFreeTrialQuestion(_q: PoliceQuestion): boolean {
  return false;
}

export function extractUnlockedMajors(_statsJson: unknown): MajorAddonKey[] {
  return [];
}

export function getPublicMajorsSummary() {
  return MAJOR_ADDON_CATALOG.map((m) => ({
    ...m,
    count: POLICE_QUESTIONS.filter((q) => q.category === m.categoryName).length,
  }));
}
