import type { AppLanguage } from "@/shared/types/language.types";
import type { ThemePreference } from "@/shared/types/theme.types";
import type { CurrencyCode } from "@/shared/constants/currencies";
import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";

export type ExportScope = { kind: "all" } | { kind: "wallet"; walletId: string };

/** `YYYY-MM-DD` or null. An empty bound means unbounded. */
export interface ExportRange {
  from: string | null;
  to: string | null;
}

export interface ExportSettings {
  preferredCurrency: CurrencyCode;
  language: AppLanguage;
  theme: ThemePreference;
  includeInTotalDefault: boolean;
  appVersion: string;
  /** ISO datetime. */
  exportedAt: string;
}

export interface ExportSnapshot {
  wallets: Wallet[];
  transactions: Transaction[];
  transfers: Transfer[];
  categories: Category[];
  settings: ExportSettings;
  /** Translated label used when a movement references a missing category. */
  fallbackCategoryLabel: string;
  /** Account display name or email, used only for the file name. */
  accountName: string;
}

export interface ExportRequest {
  scope: ExportScope;
  range: ExportRange;
}

export type ExportCell = string | number | boolean | null;

export interface ExportSheet {
  name: string;
  rows: ExportCell[][];
}

export interface ExportWorkbook {
  fileName: string;
  sheets: ExportSheet[];
  /** Data rows across `Gastos`, `Ingresos` and `Transferencias`. */
  rowCount: number;
}

export interface ExportFile {
  fileName: string;
  base64: string;
  rowCount: number;
}
