// SERVER-ONLY M4Pro Compatibility Stub (M4Pro includes all 5 core subjects in PRO, no Add-ons)

import { M4_QUESTIONS, type M4Question } from "@/data/m4pro/questions";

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

export function getMajorQuestions(_key: string): M4Question[] {
  return [];
}

export function isMajorFreeTrialQuestion(_q: M4Question): boolean {
  return false;
}

export function extractUnlockedMajors(_statsJson: unknown): MajorAddonKey[] {
  return [];
}

export function getPublicMajorsSummary() {
  return MAJOR_ADDON_CATALOG.map((m) => ({
    ...m,
    count: M4_QUESTIONS.filter((q) => q.category === m.categoryName).length,
  }));
}
