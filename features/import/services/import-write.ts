import type {
  ImportWriteDependencies,
  ImportWriteResult,
  ImportPlan,
} from "../types/import.types";
import { writeCategories } from "./import-write.categories";
import { writeWallets } from "./import-write.entities";
import { writeRecords } from "./import-write.records";
import { applyImportedSettings } from "./import-write.settings";
import { createWriteState } from "./import-write.state";

/**
 * Writes a confirmed plan through the existing repositories. Wallets and
 * categories go first so records can reference them; records are written in
 * chronological order so computed opening balances hold.
 */
export async function writeImportPlan(
  ownerId: string,
  plan: ImportPlan,
  deps: ImportWriteDependencies,
): Promise<ImportWriteResult> {
  const state = createWriteState(ownerId.trim(), deps);

  await writeWallets(state, plan.model, plan.walletDecisions);
  await writeCategories(state, plan.model, plan.categoryDecisions);
  await writeRecords(state, plan.model, plan.recordDecisions);

  if (plan.choices.applySettings) {
    await applyImportedSettings(state, plan.settings);
  }

  return state.result;
}
