import { FirebaseCategoryRepository } from "@/features/categories/repositories/firebase-category.repository";
import { FirebaseProfileRepository } from "@/features/profile/repositories/firebase-profile.repository";
import { FirebaseTransactionRepository } from "@/features/transactions/repositories/firebase-transaction.repository";
import { FirebaseTransferRepository } from "@/features/transfers/repositories/firebase-transfer.repository";
import { FirebaseWalletRepository } from "@/features/wallets/repositories/firebase-wallet.repository";
import { saveLanguagePreference } from "@/shared/lib/language-storage";
import { saveThemePreference } from "@/shared/lib/theme-storage";

import type { ImportWriteDependencies } from "../types/import.types";
import { ImportService } from "./import.service";

let importServiceInstance: ImportService | null = null;

/**
 * Import is a bulk, explicit restore: it talks to Firestore directly instead of
 * the offline outbox. The outbox validates every movement against local wallet
 * and category rows, and a bulk import creates both in the same run; queueing
 * it would half-apply the file. The user reads the file and confirms online, and
 * the next sync pull fills the local cache.
 */
export function getImportService(): ImportService {
  if (!importServiceInstance) {
    importServiceInstance = new ImportService(buildImportDependencies());
  }

  return importServiceInstance;
}

export function buildImportDependencies(): ImportWriteDependencies {
  return {
    wallets: new FirebaseWalletRepository(),
    categories: new FirebaseCategoryRepository(),
    transactions: new FirebaseTransactionRepository(),
    transfers: new FirebaseTransferRepository(),
    profile: new FirebaseProfileRepository(),
    preferences: {
      saveLanguage: saveLanguagePreference,
      saveTheme: saveThemePreference,
    },
  };
}
