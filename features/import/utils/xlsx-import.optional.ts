import {
  IMPORT_CATEGORY_HEADERS,
  IMPORT_SETTINGS_HEADERS,
  IMPORT_SHEET_NAMES,
  IMPORT_WALLET_HEADERS,
} from "../constants/import-layout";
import type {
  ImportedCategory,
  ImportedSettings,
  ImportedWallet,
} from "../types/import.types";
import {
  parseCategorySheet,
  parseWalletSheet,
} from "./xlsx-import.metadata";
import { parseSettingsSheet } from "./xlsx-import.settings";
import { readOptionalSheet, type ImportWorkbookSheets } from "./xlsx-import.workbook";

export function readExplicitWallets(
  workbook: ImportWorkbookSheets,
): ImportedWallet[] {
  const rows = readOptionalSheet(
    workbook,
    IMPORT_SHEET_NAMES.wallets,
    IMPORT_WALLET_HEADERS,
  );

  return rows ? parseWalletSheet(rows) : [];
}

export function readExplicitCategories(
  workbook: ImportWorkbookSheets,
): ImportedCategory[] {
  const rows = readOptionalSheet(
    workbook,
    IMPORT_SHEET_NAMES.categories,
    IMPORT_CATEGORY_HEADERS,
  );

  return rows ? parseCategorySheet(rows) : [];
}

export function readSettings(
  workbook: ImportWorkbookSheets,
): ImportedSettings | null {
  const rows = readOptionalSheet(
    workbook,
    IMPORT_SHEET_NAMES.settings,
    IMPORT_SETTINGS_HEADERS,
  );

  return rows ? parseSettingsSheet(rows) : null;
}
