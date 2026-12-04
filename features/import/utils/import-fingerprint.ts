import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import { roundMoney } from "@/shared/utils/money";

import type { ImportedMovement, ImportedTransfer } from "../types/import.types";

const SEPARATOR = "\u0001";

function join(values: readonly (string | number)[]): string {
  return values.join(SEPARATOR);
}

/** `(date, type, amount, currency, wallet, category, concept)`. */
export function movementFingerprintOf(movement: ImportedMovement): string {
  return join([
    movement.date,
    movement.type,
    movement.amountCents,
    movement.currency,
    movement.walletName,
    movement.categoryName,
    movement.concept,
  ]);
}

/** `(date, transfer, amount, currency, from, to, notes)`. */
export function transferFingerprintOf(transfer: ImportedTransfer): string {
  return join([
    transfer.date,
    "transfer",
    transfer.amountCents,
    transfer.currency,
    transfer.fromWalletName,
    transfer.toWalletName,
    transfer.notes ?? "",
  ]);
}

export function existingMovementFingerprint(
  transaction: Transaction,
  wallets: readonly Wallet[],
  categories: readonly Category[],
): string {
  const wallet = wallets.find((candidate) => candidate.id === transaction.walletId);
  const category = categories.find(
    (candidate) =>
      candidate.id === transaction.categoryId ||
      candidate.legacyId === transaction.categoryId,
  );

  return join([
    transaction.date,
    transaction.type,
    Math.round(roundMoney(transaction.amount) * 100),
    transaction.currency,
    wallet?.name ?? transaction.walletName ?? transaction.walletId,
    category?.name ?? transaction.categoryId,
    transaction.concept,
  ]);
}

export function existingTransferFingerprint(
  transfer: Transfer,
  wallets: readonly Wallet[],
): string {
  const from = wallets.find(
    (candidate) => candidate.id === transfer.fromWalletId,
  );
  const to = wallets.find((candidate) => candidate.id === transfer.toWalletId);

  return join([
    transfer.date,
    "transfer",
    Math.round(roundMoney(transfer.amount) * 100),
    transfer.currency,
    from?.name ?? transfer.fromWalletName ?? transfer.fromWalletId,
    to?.name ?? transfer.toWalletName ?? transfer.toWalletId,
    transfer.notes ?? "",
  ]);
}
