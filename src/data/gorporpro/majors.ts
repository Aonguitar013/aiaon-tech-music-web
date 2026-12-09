// SERVER-ONLY GorPorPro Add-on Stub (OCSC Part A has no teacher majors)
// Kept as a clean zero-leak compatibility layer for shared API routes.

import { KRU_QUESTIONS, type KruQuestion } from "@/data/gorporpro/questions";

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

export function getMajorQuestions(_key: string): KruQuestion[] {
  return [];
}

export function isMajorFreeTrialQuestion(_q: KruQuestion): boolean {
  return false;
}

export function extractUnlockedMajors(_statsJson: unknown): MajorAddonKey[] {
  return [];
}

export function getPublicMajorsSummary() {
  return MAJOR_ADDON_CATALOG.map((m) => ({
    ...m,
    count: KRU_QUESTIONS.filter((q) => q.category === m.categoryName).length,
  }));
}
