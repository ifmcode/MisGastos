import type {
  ImportCategoryDecision,
  ImportChoices,
  ImportExistingData,
  ImportModel,
  ImportPlan,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";
import { computeBalanceWarnings } from "./import-preflight.balances";
import {
  applyCategoryChoices,
  applyRecordChoices,
  applyWalletChoices,
  createDefaultChoices,
} from "./import-preflight.choices";
import { cascadeRecordDecisions, computeCounts } from "./import-preflight.counts";
import { buildCategoryDecisions } from "./import-preflight.categories";
import { buildWalletDecisions } from "./import-preflight.entities";
import { assignOpeningBalances } from "./import-preflight.opening";
import { buildRecordDecisions } from "./import-preflight.records";

/** Default preflight: every decision keeps its suggested resolution. */
export function buildImportPreflight(
  model: ImportModel,
  existing: ImportExistingData,
): ImportPlan {
  const wallets = buildWalletDecisions(model, existing);
  const categories = buildCategoryDecisions(model, existing);
  const records = buildRecordDecisions(model, existing);
  const choices = createDefaultChoices(wallets, categories, records);

  return finalizePlan(model, wallets, categories, records, choices);
}

export function buildImportPlan(
  model: ImportModel,
  existing: ImportExistingData,
  choices: ImportChoices,
): ImportPlan {
  return finalizePlan(
    model,
    applyWalletChoices(buildWalletDecisions(model, existing), choices.wallets),
    applyCategoryChoices(
      buildCategoryDecisions(model, existing),
      choices.categories,
    ),
    applyRecordChoices(buildRecordDecisions(model, existing), choices.records),
    { ...choices, applySettings: choices.applySettings === true },
  );
}

function finalizePlan(
  model: ImportModel,
  wallets: ImportWalletDecision[],
  categories: ImportCategoryDecision[],
  records: ImportRecordDecision[],
  choices: ImportChoices,
): ImportPlan {
  const cascaded = cascadeRecordDecisions(model, wallets, categories, records);
  const withOpening = assignOpeningBalances(
    model,
    wallets,
    categories,
    cascaded,
  );

  return {
    model,
    choices,
    walletDecisions: withOpening,
    categoryDecisions: categories,
    recordDecisions: cascaded,
    settings: model.settings,
    counts: computeCounts(model, withOpening, categories, cascaded),
    warnings: model.warnings,
    balanceWarnings: computeBalanceWarnings(
      model,
      withOpening,
      categories,
      cascaded,
    ),
  };
}
