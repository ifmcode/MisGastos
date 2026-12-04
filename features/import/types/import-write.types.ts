import type { AppLanguage } from "@/shared/types/language.types";
import type { ThemePreference } from "@/shared/types/theme.types";
import type { ICategoryRepository } from "@/features/categories/repositories/category.repository";
import type { IProfileRepository } from "@/features/profile/repositories/profile.repository";
import type { ITransactionRepository } from "@/features/transactions/repositories/transaction.repository";
import type { ITransferRepository } from "@/features/transfers/repositories/transfer.repository";
import type { IWalletRepository } from "@/features/wallets/repositories/wallet.repository";

export type ImportWriteKind = "wallet" | "category" | "movement" | "transfer";

export interface ImportWriteChunk {
  kind: ImportWriteKind;
  index: number;
  attempted: number;
  written: number;
  failed: number;
}

export interface ImportWriteFailure {
  kind: ImportWriteKind | "settings";
  key: string;
  code: string;
  walletKey?: string;
  categoryKey?: string;
}

export interface ImportWriteResult {
  written: {
    wallets: number;
    categories: number;
    movements: number;
    transfers: number;
    settingsApplied: boolean;
  };
  failed: {
    wallets: number;
    categories: number;
    movements: number;
    transfers: number;
  };
  chunks: ImportWriteChunk[];
  errors: ImportWriteFailure[];
}

export interface ImportPreferenceSavers {
  saveLanguage?: (language: AppLanguage) => Promise<void>;
  saveTheme?: (theme: ThemePreference) => Promise<void>;
}

/** Repositories the import writes through. Never Firebase directly. */
export interface ImportWriteDependencies {
  wallets: IWalletRepository;
  categories: ICategoryRepository;
  transactions: ITransactionRepository;
  transfers: ITransferRepository;
  profile?: IProfileRepository;
  preferences?: ImportPreferenceSavers;
}
