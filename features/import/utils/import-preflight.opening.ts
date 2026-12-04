import type {
  ImportCategoryDecision,
  ImportModel,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";
import {
  projectWalletBalances,
  readProjection,
  type WalletProjection,
} from "./import-preflight.projection";
import { isWrittenEntity } from "./import-preflight.shared";

/**
 * Minimum opening balance that lets every chronological outgoing transfer pass
 * the repository's sufficient-funds rule. A wallet without outgoing transfers
 * needs no opening balance, because an expense may legitimately go negative.
 */
export function requiredOpeningCents(projection: WalletProjection): number {
  if (!projection.hasOutgoingTransfer) return 0;
  return projection.minRunningCents < 0 ? -projection.minRunningCents : 0;
}

/**
 * Opening balance of a new/renamed wallet:
 * - with an exported balance, derive `balance - net` so the final balance
 *   matches the file;
 * - a negative opening cannot be trusted/represented, so fall back to the
 *   transfer minimum and let the balance warning explain the difference;
 * - never let the opening be lower than the transfer minimum.
 */
export function computeOpeningBalanceCents(
  wallet: ImportWalletDecision,
  projection: WalletProjection,
): number {
  const required = requiredOpeningCents(projection);

  if (wallet.balanceCents === undefined) return required;

  const derived = wallet.balanceCents - projection.netCents;
  if (derived < 0) return required;

  return Math.max(derived, required);
}

/**
 * Computes the opening balance of every new/renamed wallet from the planned
 * records. Reused wallets are never re-based.
 */
export function assignOpeningBalances(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): ImportWalletDecision[] {
  const projections = projectWalletBalances(
    model,
    wallets,
    categories,
    records,
  );

  return wallets.map((wallet) => {
    if (!isWrittenEntity(wallet.resolution)) return wallet;

    return {
      ...wallet,
      openingBalanceCents: computeOpeningBalanceCents(
        wallet,
        readProjection(projections, wallet.key),
      ),
    };
  });
}
