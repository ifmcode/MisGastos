import type {
  ImportModel,
  ImportWarning,
  ImportedWallet,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import { validateCategories, validateWallets } from "./import-validation.entities";
import {
  assertCurrency,
  assertDate,
  assertMoney,
  assertUniqueId,
  assertUniqueKey,
  dedupeWarnings,
} from "./import-validation.helpers";

/**
 * Pure integrity check of the parsed model. Any defect aborts the whole read;
 * currency conflicts are warnings for XLSX sources and errors for snapshots,
 * which carry the app's own single-currency wallets.
 */
export function validateImportModel(model: ImportModel): ImportModel {
  if (model.movements.length === 0 && model.transfers.length === 0) {
    throw new ImportError("EMPTY_WORKBOOK");
  }

  const wallets = validateWallets(model.wallets);
  const categories = validateCategories(model.categories);
  const warnings = [...model.warnings];

  validateMovements(model, wallets, categories, warnings);
  validateTransfers(model, wallets, warnings);

  return { ...model, warnings: dedupeWarnings(warnings) };
}

function validateMovements(
  model: ImportModel,
  wallets: Map<string, ImportedWallet>,
  categories: ReturnType<typeof validateCategories>,
  warnings: ImportWarning[],
): void {
  const keys = new Set<string>();
  const ids = new Set<string>();

  for (const movement of model.movements) {
    assertUniqueKey(keys, movement.key);
    assertUniqueId(ids, movement.id);
    assertMoney(movement.amountCents);
    assertCurrency(movement.currency);
    assertDate(movement.date);

    const wallet = wallets.get(movement.walletKey);
    const category = categories.get(movement.categoryKey);

    if (!wallet) {
      throw new ImportError("MISSING_WALLET", { details: movement.walletKey });
    }
    if (!category) {
      throw new ImportError("MISSING_CATEGORY", { details: movement.categoryKey });
    }
    if (category.type !== movement.type) {
      throw new ImportError("CATEGORY_TYPE_MISMATCH", {
        details: movement.categoryKey,
      });
    }

    collectCurrencyConflict(model, wallet, movement.currency, warnings);
  }
}

function validateTransfers(
  model: ImportModel,
  wallets: Map<string, ImportedWallet>,
  warnings: ImportWarning[],
): void {
  const keys = new Set<string>();
  const ids = new Set<string>();

  for (const transfer of model.transfers) {
    assertUniqueKey(keys, transfer.key);
    assertUniqueId(ids, transfer.id);
    assertMoney(transfer.amountCents);
    assertCurrency(transfer.currency);
    assertDate(transfer.date);

    if (transfer.fromWalletKey === transfer.toWalletKey) {
      throw new ImportError("INVALID_ROW", { details: "same wallet transfer" });
    }

    const from = wallets.get(transfer.fromWalletKey);
    const to = wallets.get(transfer.toWalletKey);

    if (!from) {
      throw new ImportError("MISSING_WALLET", {
        details: transfer.fromWalletKey,
      });
    }
    if (!to) {
      throw new ImportError("MISSING_WALLET", {
        details: transfer.toWalletKey,
      });
    }

    collectCurrencyConflict(model, from, transfer.currency, warnings);
    collectCurrencyConflict(model, to, transfer.currency, warnings);
  }
}

function collectCurrencyConflict(
  model: ImportModel,
  wallet: ImportedWallet,
  currency: string,
  warnings: ImportWarning[],
): void {
  if (wallet.currency === currency) return;

  if (model.source === "snapshot") {
    throw new ImportError("CURRENCY_MISMATCH", {
      details: `${wallet.name}: ${wallet.currency}/${currency}`,
    });
  }

  warnings.push({
    code: "WALLET_CURRENCY_CONFLICT",
    value: `${wallet.name}: ${wallet.currency}/${currency}`,
  });
}

