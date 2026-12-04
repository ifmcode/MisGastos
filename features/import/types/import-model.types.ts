import type { AppLanguage } from "@/shared/types/language.types";
import type { ThemePreference } from "@/shared/types/theme.types";
import type { CurrencyCode } from "@/shared/constants/currencies";
import type {
  Category,
  CategoryType,
} from "@/features/categories/types/category.types";
import type {
  Transaction,
  TransactionType,
} from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet, WalletType } from "@/features/wallets/types/wallet.types";

/** Where an import model came from. The snapshot is restore-only. */
export type ImportSource = "misgastos-xlsx" | "my-finance" | "snapshot";

export type ImportWarningCode =
  | "INCOMING_TRANSFER_AMOUNT_MISMATCH"
  | "WALLET_CURRENCY_CONFLICT"
  | "CARTERAS_BALANCE_MISMATCH";

export interface ImportWarning {
  code: ImportWarningCode;
  /** 1-based workbook row, when the warning points at a concrete row. */
  row?: number;
  value?: string;
}

export interface ImportedWallet {
  /** `id:<id>` when the file carries an id, otherwise `name:<trimmed name>`. */
  key: string;
  id?: string;
  name: string;
  type: WalletType;
  currency: CurrencyCode;
  includeInTotal: boolean;
  archivedAt?: string;
  balanceCents?: number;
  inferred: boolean;
}

export interface ImportedCategory {
  key: string;
  id?: string;
  name: string;
  type: CategoryType;
  inferred: boolean;
}

export interface ImportedMovement {
  key: string;
  id?: string;
  type: TransactionType;
  amountCents: number;
  currency: CurrencyCode;
  date: string;
  walletKey: string;
  walletName: string;
  categoryKey: string;
  categoryName: string;
  concept: string;
  notes?: string;
}

export interface ImportedTransfer {
  key: string;
  id?: string;
  amountCents: number;
  currency: CurrencyCode;
  date: string;
  fromWalletKey: string;
  fromWalletName: string;
  toWalletKey: string;
  toWalletName: string;
  notes?: string;
}

export interface ImportedSettings {
  formatVersion: number;
  exportedAt?: string;
  appVersion?: string;
  preferredCurrency?: CurrencyCode;
  language?: AppLanguage;
  theme?: ThemePreference;
  includeInTotalDefault?: boolean;
}

export interface ImportModel {
  source: ImportSource;
  formatVersion: number;
  wallets: ImportedWallet[];
  categories: ImportedCategory[];
  movements: ImportedMovement[];
  transfers: ImportedTransfer[];
  settings: ImportedSettings | null;
  warnings: ImportWarning[];
}

/** Owner data the preflight compares the import model against. */
export interface ImportExistingData {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
}
