import type {
  ImportedCategory,
  ImportedWallet,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import {
  assertCurrency,
  assertUniqueId,
  assertUniqueKey,
} from "./import-validation.helpers";

export function validateWallets(
  input: readonly ImportedWallet[],
): Map<string, ImportedWallet> {
  const wallets = new Map<string, ImportedWallet>();
  const keys = new Set<string>();
  const ids = new Set<string>();

  for (const wallet of input) {
    assertUniqueKey(keys, wallet.key);
    assertUniqueId(ids, wallet.id);

    if (wallet.name.trim().length === 0) {
      throw new ImportError("INVALID_ROW", { details: "wallet name" });
    }
    assertCurrency(wallet.currency);

    if (wallet.type !== "cash" && wallet.type !== "bank" && wallet.type !== "other") {
      throw new ImportError("INVALID_ROW", { details: "wallet type" });
    }
    if (typeof wallet.includeInTotal !== "boolean") {
      throw new ImportError("INVALID_ROW", { details: "includeInTotal" });
    }
    if (wallet.archivedAt !== undefined && typeof wallet.archivedAt !== "string") {
      throw new ImportError("INVALID_ROW", { details: "archivedAt" });
    }
    if (
      wallet.balanceCents !== undefined &&
      (!Number.isInteger(wallet.balanceCents) ||
        !Number.isFinite(wallet.balanceCents))
    ) {
      throw new ImportError("INVALID_MONEY", { details: wallet.key });
    }

    wallets.set(wallet.key, wallet);
  }

  return wallets;
}

export function validateCategories(
  input: readonly ImportedCategory[],
): Map<string, ImportedCategory> {
  const categories = new Map<string, ImportedCategory>();
  const keys = new Set<string>();
  const ids = new Set<string>();

  for (const category of input) {
    assertUniqueKey(keys, category.key);
    assertUniqueId(ids, category.id);

    if (category.name.trim().length === 0) {
      throw new ImportError("INVALID_ROW", { details: "category name" });
    }
    if (category.type !== "expense" && category.type !== "income") {
      throw new ImportError("INVALID_ROW", { details: "category type" });
    }

    categories.set(category.key, category);
  }

  return categories;
}
