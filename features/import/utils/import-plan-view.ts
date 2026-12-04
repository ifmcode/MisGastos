import type { CurrencyCode } from "@/shared/constants/currencies";

import type {
  ImportCategoryDecision,
  ImportPlan,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";

export interface ImportPlanSelection {
  newWallets: ImportWalletDecision[];
  walletConflicts: ImportWalletDecision[];
  newCategories: ImportCategoryDecision[];
  categoryConflicts: ImportCategoryDecision[];
  recordConflicts: ImportRecordDecision[];
  skippedCount: number;
  reusedCount: number;
}

const EMPTY_SELECTION: ImportPlanSelection = {
  newWallets: [],
  walletConflicts: [],
  newCategories: [],
  categoryConflicts: [],
  recordConflicts: [],
  skippedCount: 0,
  reusedCount: 0,
};

/** Splits the plan into the entity/conflict groups the preflight renders. */
export function selectImportPlan(plan: ImportPlan | null): ImportPlanSelection {
  if (!plan) return EMPTY_SELECTION;

  const counts = plan.counts;

  return {
    newWallets: plan.walletDecisions.filter(
      (wallet) => wallet.status === "new",
    ),
    walletConflicts: plan.walletDecisions.filter(
      (wallet) => wallet.status !== "new",
    ),
    newCategories: plan.categoryDecisions.filter(
      (category) => category.status === "new",
    ),
    categoryConflicts: plan.categoryDecisions.filter(
      (category) => category.status !== "new",
    ),
    recordConflicts: plan.recordDecisions.filter(
      (record) => record.status !== "new" && record.status !== "duplicate",
    ),
    skippedCount:
      counts.walletsSkipped +
      counts.categoriesSkipped +
      counts.movementsSkipped +
      counts.transfersSkipped,
    reusedCount:
      counts.walletsReused +
      counts.categoriesReused +
      counts.movementsReused +
      counts.transfersReused,
  };
}

/** Currency of a wallet named by a balance warning, when it can be resolved. */
export function findWalletCurrency(
  plan: ImportPlan | null,
  walletName: string,
): CurrencyCode | null {
  if (!plan) return null;

  const decision = plan.walletDecisions.find(
    (wallet) =>
      wallet.sourceName === walletName || wallet.name === walletName,
  );

  return decision?.currency ?? null;
}
