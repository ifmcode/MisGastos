import type { Category } from "@/features/categories/types/category.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import type { CurrencyCode } from "@/shared/constants/currencies";
import { roundMoney } from "@/shared/utils/money";
import type { ExportCell } from "../types/export.types";

/** Wallet name from the snapshot, then the stored display name, then empty. */
export function resolveWalletName(
  wallets: readonly Wallet[],
  walletId: string,
  fallbackName?: string,
): string {
  const wallet = wallets.find((candidate) => candidate.id === walletId);
  if (wallet) return wallet.name;
  return fallbackName ?? "";
}

/** Category name resolved by document id or legacy id, then the fallback label. */
export function resolveCategoryName(
  categories: readonly Category[],
  categoryId: string,
  fallbackLabel: string,
): string {
  const category = categories.find(
    (candidate) =>
      candidate.id === categoryId || candidate.legacyId === categoryId,
  );
  return category ? category.name : fallbackLabel;
}

/**
 * Default-currency pair. Filled only when the movement currency already equals
 * the preferred currency: there is never a conversion.
 */
export function defaultCurrencyPair(
  amount: number,
  currency: CurrencyCode,
  preferredCurrency: CurrencyCode,
): ExportCell[] {
  return currency === preferredCurrency
    ? [roundMoney(amount), currency]
    : ["", ""];
}

/** Account-currency pair: the real amount and its currency, always filled. */
export function accountCurrencyPair(
  amount: number,
  currency: CurrencyCode,
): ExportCell[] {
  return [roundMoney(amount), currency];
}

export function amountCell(value: number): number {
  return roundMoney(value);
}

/** Text columns prefer `""` over `null` so a reader always sees a value. */
export function textCell(value: string | null | undefined): string {
  return value ?? "";
}
