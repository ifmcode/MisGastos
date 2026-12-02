import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import {
  EXPORT_FORMAT_VERSION,
  EXPORT_SETTINGS_KEYS,
} from "../constants/export-layout";
import type { ExportCell, ExportSettings } from "../types/export.types";
import {
  formatSpanishLongDate,
  type ExportPeriodBounds,
} from "./export-range";
import {
  accountCurrencyPair,
  amountCell,
  defaultCurrencyPair,
  resolveCategoryName,
  resolveWalletName,
  textCell,
} from "./export-values";

/** Everything a data row needs besides the record itself. */
export interface ExportRowContext {
  wallets: readonly Wallet[];
  categories: readonly Category[];
  settings: ExportSettings;
  fallbackCategoryLabel: string;
  period: ExportPeriodBounds;
}

export function buildTitleRow(
  prefix: string,
  period: ExportPeriodBounds,
): ExportCell[] {
  const from = formatSpanishLongDate(period.from);
  const to = formatSpanishLongDate(period.to);
  return [`${prefix} ${from} y ${to}`];
}

export function buildMovementRows(
  transactions: readonly Transaction[],
  context: ExportRowContext,
): ExportCell[][] {
  const { wallets, categories, settings, fallbackCategoryLabel } = context;

  return transactions.map((transaction) => {
    const category = resolveCategoryName(
      categories,
      transaction.categoryId,
      fallbackCategoryLabel,
    );
    const wallet = resolveWalletName(
      wallets,
      transaction.walletId,
      transaction.walletName,
    );
    const defaultPair = defaultCurrencyPair(
      transaction.amount,
      transaction.currency,
      settings.preferredCurrency,
    );
    const accountPair = accountCurrencyPair(
      transaction.amount,
      transaction.currency,
    );

    return [
      transaction.date,
      category,
      wallet,
      ...defaultPair,
      ...accountPair,
      // Third-currency pair: always empty, MisGastos never converts.
      "",
      "",
      // Etiquetas: MisGastos has no tags.
      "",
      transaction.concept,
      textCell(transaction.notes),
      transaction.id,
    ];
  });
}

export function buildTransferRows(
  transfers: readonly Transfer[],
  context: ExportRowContext,
): ExportCell[][] {
  const { wallets } = context;

  return transfers.map((transfer) => [
    transfer.date,
    resolveWalletName(wallets, transfer.fromWalletId, transfer.fromWalletName),
    resolveWalletName(wallets, transfer.toWalletId, transfer.toWalletName),
    // Single-currency: only the outgoing pair is filled.
    ...accountCurrencyPair(transfer.amount, transfer.currency),
    "",
    "",
    // A transfer has no concept, so `Comentario` stays empty and its notes keep
    // flowing through `Notas`, which the importer maps back to `notes`.
    "",
    textCell(transfer.notes),
    transfer.id,
  ]);
}

export function buildWalletRows(wallets: readonly Wallet[]): ExportCell[][] {
  return wallets.map((wallet) => [
    wallet.name,
    wallet.type,
    wallet.currency,
    wallet.includeInTotal,
    amountCell(wallet.balance),
    textCell(wallet.archivedAt),
    wallet.id,
  ]);
}

export function buildCategoryRows(categories: readonly Category[]): ExportCell[][] {
  return categories.map((category) => [category.name, category.type, category.id]);
}

export function buildSettingsRows(settings: ExportSettings): ExportCell[][] {
  return [
    [EXPORT_SETTINGS_KEYS.formatVersion, EXPORT_FORMAT_VERSION],
    [EXPORT_SETTINGS_KEYS.exportedAt, settings.exportedAt],
    [EXPORT_SETTINGS_KEYS.appVersion, settings.appVersion],
    [EXPORT_SETTINGS_KEYS.preferredCurrency, settings.preferredCurrency],
    [EXPORT_SETTINGS_KEYS.language, settings.language],
    [EXPORT_SETTINGS_KEYS.theme, settings.theme],
    [
      EXPORT_SETTINGS_KEYS.includeInTotalDefault,
      settings.includeInTotalDefault ? "true" : "false",
    ],
  ];
}
