import type {
  ImportBalanceWarning,
  ImportCategoryDecision,
  ImportModel,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";
import {
  projectWalletBalances,
  readProjection,
} from "./import-preflight.projection";
import { isWrittenEntity } from "./import-preflight.shared";

/**
 * Compares every wallet that carries an exported balance with the value the
 * import will actually produce. New wallets include their opening balance;
 * reused wallets add the imported net on top of the stored balance. It is
 * always a warning: the file balance is never written over a stored one.
 */
export function computeBalanceWarnings(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): ImportBalanceWarning[] {
  const projections = projectWalletBalances(
    model,
    wallets,
    categories,
    records,
  );
  const warnings: ImportBalanceWarning[] = [];

  for (const wallet of wallets) {
    if (wallet.balanceCents === undefined) continue;

    const projection = readProjection(projections, wallet.key);

    if (isWrittenEntity(wallet.resolution)) {
      const recomputedCents =
        (wallet.openingBalanceCents ?? 0) + projection.netCents;

      if (recomputedCents !== wallet.balanceCents) {
        warnings.push({
          walletName: wallet.name,
          expectedCents: wallet.balanceCents,
          recomputedCents,
          mode: "new",
        });
      }
      continue;
    }

    if (wallet.resolution !== "reuse" || wallet.existingBalanceCents === undefined) {
      continue;
    }

    const recomputedCents = wallet.existingBalanceCents + projection.netCents;

    if (recomputedCents !== wallet.balanceCents) {
      warnings.push({
        walletName: wallet.name,
        expectedCents: wallet.balanceCents,
        recomputedCents,
        mode: "reused",
      });
    }
  }

  return warnings;
}
