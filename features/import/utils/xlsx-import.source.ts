import { IMPORT_SHEET_NAMES } from "../constants/import-layout";
import type {
  ImportModel,
  ImportWarning,
} from "../types/import.types";
import { validateImportModel } from "./import-validation";
import {
  buildCategoryCollection,
  type CategoryReference,
} from "./xlsx-import.categories";
import {
  buildWalletCollection,
  type WalletReference,
} from "./xlsx-import.wallets";
import {
  readExplicitCategories,
  readExplicitWallets,
  readSettings,
} from "./xlsx-import.optional";
import { resolveMovement, resolveTransfer } from "./xlsx-import.resolve";
import {
  parseMovementRow,
  parseTransferRow,
  type RawMovement,
  type RawTransfer,
} from "./xlsx-import.rows";
import {
  assertRequiredSheets,
  readDataSheet,
  readImportWorkbook,
} from "./xlsx-import.workbook";

/** base64 XLSX -> validated import model. Throws `ImportError` on any defect. */
export function parseXlsxModel(base64: string): ImportModel {
  const workbook = readImportWorkbook(base64);
  assertRequiredSheets(workbook);

  const warnings: ImportWarning[] = [];
  const movements: RawMovement[] = [
    ...readDataSheet(workbook, IMPORT_SHEET_NAMES.expenses, "expense").map(
      (row) => parseMovementRow(row, "expense", IMPORT_SHEET_NAMES.expenses),
    ),
    ...readDataSheet(workbook, IMPORT_SHEET_NAMES.incomes, "income").map(
      (row) => parseMovementRow(row, "income", IMPORT_SHEET_NAMES.incomes),
    ),
  ];
  const transfers: RawTransfer[] = [];

  for (const row of readDataSheet(
    workbook,
    IMPORT_SHEET_NAMES.transfers,
    "transfer",
  )) {
    const parsed = parseTransferRow(row);
    transfers.push(parsed.transfer);
    warnings.push(...parsed.warnings);
  }

  const explicitWallets = readExplicitWallets(workbook);
  const explicitCategories = readExplicitCategories(workbook);
  const settings = readSettings(workbook);

  const walletReferences = buildWalletReferences(movements, transfers);
  const categoryReferences: CategoryReference[] = movements.map(
    (movement) => ({
      name: movement.categoryName,
      type: movement.type,
      row: movement.row,
    }),
  );

  const walletCollection = buildWalletCollection(
    explicitWallets,
    walletReferences,
  );
  const categoryCollection = buildCategoryCollection(
    explicitCategories,
    categoryReferences,
  );

  const model: ImportModel = {
    source: settings ? "misgastos-xlsx" : "my-finance",
    formatVersion: settings?.formatVersion ?? 0,
    wallets: walletCollection.wallets,
    categories: categoryCollection.categories,
    movements: movements.map((movement) =>
      resolveMovement(movement, walletCollection, categoryCollection),
    ),
    transfers: transfers.map((transfer) =>
      resolveTransfer(transfer, walletCollection),
    ),
    settings,
    warnings: [...warnings, ...walletCollection.warnings],
  };

  return validateImportModel(model);
}

function buildWalletReferences(
  movements: readonly RawMovement[],
  transfers: readonly RawTransfer[],
): WalletReference[] {
  return [
    ...movements.map((movement) => ({
      name: movement.walletName,
      currency: movement.currency,
      row: movement.row,
    })),
    ...transfers.map((transfer) => ({
      name: transfer.fromWalletName,
      currency: transfer.currency,
      row: transfer.row,
    })),
    ...transfers.map((transfer) => ({
      name: transfer.toWalletName,
      currency: transfer.currency,
      row: transfer.row,
    })),
  ];
}
