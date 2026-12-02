import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import { ExportServiceError } from "./export.errors";
import type {
  ExportRequest,
  ExportScope,
  ExportSnapshot,
} from "../types/export.types";
import {
  isDateInRange,
  resolveExportRange,
  toIsoDatePart,
  type ExportRangeBounds,
} from "./export-range";

/** Minimal shape needed to order movements and transfers deterministically. */
export interface ExportRecord {
  date: string;
  createdAt: string | Date;
  id: string;
}

export interface ExportSelection {
  /** Selected wallet in wallet scope; `null` for the whole account. */
  scopeWallet: Wallet | null;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  range: ExportRangeBounds;
}

function toTimestamp(value: string | Date): number {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/** Newest first, then newest creation, then id ascending for determinism. */
export function compareByRecency(first: ExportRecord, second: ExportRecord): number {
  const firstDate = toIsoDatePart(first.date);
  const secondDate = toIsoDatePart(second.date);
  if (firstDate !== secondDate) return firstDate < secondDate ? 1 : -1;

  const createdComparison = toTimestamp(second.createdAt) - toTimestamp(first.createdAt);
  if (createdComparison !== 0) return createdComparison;

  return first.id.localeCompare(second.id);
}

export function sortByRecency<T extends ExportRecord>(records: readonly T[]): T[] {
  return [...records].sort(compareByRecency);
}

export function sortByName<T extends { name: string }>(items: readonly T[]): T[] {
  return [...items].sort((first, second) => first.name.localeCompare(second.name));
}

function resolveScopeWallet(
  snapshot: ExportSnapshot,
  scope: ExportScope,
): Wallet | null {
  if (scope.kind === "all") return null;

  const walletId = scope.walletId.trim();
  const wallet =
    walletId.length > 0
      ? snapshot.wallets.find((candidate) => candidate.id === walletId)
      : undefined;

  if (!wallet) throw new ExportServiceError("WALLET_NOT_FOUND");
  return wallet;
}

/**
 * Applies scope, range and soft-delete rules. Shared, group and other users'
 * data is never part of the snapshot, so it can never be selected here.
 */
export function selectExportData(
  snapshot: ExportSnapshot,
  request: ExportRequest,
): ExportSelection {
  const range = resolveExportRange(request.range);
  const scopeWallet = resolveScopeWallet(snapshot, request.scope);
  const walletId = scopeWallet?.id ?? null;

  const wallets =
    scopeWallet === null
      ? sortByName(snapshot.wallets)
      : [scopeWallet];

  const transactions = sortByRecency(
    snapshot.transactions.filter(
      (transaction) =>
        !transaction.deletedAt &&
        isDateInRange(transaction.date, range) &&
        (walletId === null || transaction.walletId === walletId),
    ),
  );

  const transfers = sortByRecency(
    snapshot.transfers.filter(
      (transfer) =>
        !transfer.deletedAt &&
        isDateInRange(transfer.date, range) &&
        (walletId === null ||
          transfer.fromWalletId === walletId ||
          transfer.toWalletId === walletId),
    ),
  );

  return {
    scopeWallet,
    wallets,
    categories: sortByName(snapshot.categories),
    transactions,
    transfers,
    range,
  };
}
