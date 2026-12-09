// SERVER-ONLY M1Pro Compatibility Stub (M1Pro includes all 5 core subjects in PRO, no Add-ons)

import { M1_QUESTIONS, type M1Question } from "@/data/m1pro/questions";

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

export function getMajorQuestions(_key: string): M1Question[] {
  return [];
}

export function isMajorFreeTrialQuestion(_q: M1Question): boolean {
  return false;
}

export function extractUnlockedMajors(_statsJson: unknown): MajorAddonKey[] {
  return [];
}

export function getPublicMajorsSummary() {
  return MAJOR_ADDON_CATALOG.map((m) => ({
    ...m,
    count: M1_QUESTIONS.filter((q) => q.category === m.categoryName).length,
  }));
}
