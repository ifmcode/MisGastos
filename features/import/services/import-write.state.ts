import type {
  ImportWriteDependencies,
  ImportWriteResult,
} from "../types/import.types";

export interface ImportWriteState {
  ownerId: string;
  deps: ImportWriteDependencies;
  walletIds: Map<string, string>;
  categoryIds: Map<string, string>;
  failedWallets: Set<string>;
  failedCategories: Set<string>;
  result: ImportWriteResult;
}

export function createWriteState(
  ownerId: string,
  deps: ImportWriteDependencies,
): ImportWriteState {
  return {
    ownerId,
    deps,
    walletIds: new Map<string, string>(),
    categoryIds: new Map<string, string>(),
    failedWallets: new Set<string>(),
    failedCategories: new Set<string>(),
    result: {
      written: {
        wallets: 0,
        categories: 0,
        movements: 0,
        transfers: 0,
        settingsApplied: false,
      },
      failed: { wallets: 0, categories: 0, movements: 0, transfers: 0 },
      chunks: [],
      errors: [],
    },
  };
}
