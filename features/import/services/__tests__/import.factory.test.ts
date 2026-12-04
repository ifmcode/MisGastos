import { beforeEach, describe, expect, it, jest } from "@jest/globals";

let mockOffline = false;

jest.mock("@/shared/lib/local-db/offline-first.flag", () => ({
  isOfflineFirstEnabled: () => mockOffline,
}));
jest.mock("@/shared/lib/language-storage", () => ({
  saveLanguagePreference: jest.fn(async () => undefined),
}));
jest.mock("@/shared/lib/theme-storage", () => ({
  saveThemePreference: jest.fn(async () => undefined),
}));
jest.mock("@/features/wallets/repositories/firebase-wallet.repository", () => ({
  FirebaseWalletRepository: jest.fn(() => ({ kind: "wallet-remote" })),
}));
jest.mock("@/features/categories/repositories/firebase-category.repository", () => ({
  FirebaseCategoryRepository: jest.fn(() => ({ kind: "category-remote" })),
}));
jest.mock(
  "@/features/transactions/repositories/firebase-transaction.repository",
  () => ({ FirebaseTransactionRepository: jest.fn(() => ({ kind: "transaction-remote" })) }),
);
jest.mock("@/features/transfers/repositories/firebase-transfer.repository", () => ({
  FirebaseTransferRepository: jest.fn(() => ({ kind: "transfer-remote" })),
}));
jest.mock("@/features/profile/repositories/firebase-profile.repository", () => ({
  FirebaseProfileRepository: jest.fn(() => ({ kind: "profile-remote" })),
}));

import {
  buildImportDependencies,
  getImportService,
} from "@/features/import/services/import.factory";

describe("import factory", () => {
  beforeEach(() => {
    mockOffline = false;
  });

  it("reuses one ImportService instance", () => {
    const service = getImportService();

    expect(getImportService()).toBe(service);
  });

  it("always wires the remote repositories, including when offline-first is enabled", () => {
    for (const offline of [false, true]) {
      mockOffline = offline;
      const deps = buildImportDependencies();

      expect(deps.wallets).toMatchObject({ kind: "wallet-remote" });
      expect(deps.categories).toMatchObject({ kind: "category-remote" });
      expect(deps.transactions).toMatchObject({ kind: "transaction-remote" });
      expect(deps.transfers).toMatchObject({ kind: "transfer-remote" });
      expect(deps.profile).toMatchObject({ kind: "profile-remote" });
      expect(typeof deps.preferences?.saveLanguage).toBe("function");
      expect(typeof deps.preferences?.saveTheme).toBe("function");
    }
  });
});
