import type {
  ImportModel,
  ImportedSettings,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import { validateImportModel } from "./import-validation";
import {
  buildCategoryIndex,
  buildWalletIndex,
  readCategory,
  readWallet,
} from "./snapshot-import.collections";
import { readMovement, readTransfer } from "./snapshot-import.records";
import {
  asRecord,
  readBoolean,
  readCurrency,
  readFormatVersion,
  readLanguage,
  readTheme,
  throwInvalidSnapshot,
  type RecordValue,
} from "./snapshot-import.values";

/** JSON snapshot (TICKET-054) -> validated model. Restore-only source. */
export function parseSnapshotModel(json: string): ImportModel {
  const raw = parseJson(json);
  const formatVersion = readFormatVersion(raw.formatVersion);

  const wallets = readArray(raw.wallets, "wallets").map(readWallet);
  const categories = readArray(raw.categories, "categories").map(readCategory);
  const settings = readSettings(raw.settings);

  const walletIndex = buildWalletIndex(wallets);
  const categoryIndex = buildCategoryIndex(categories);
  const movements = readArray(raw.movements, "movements").map((entry, index) =>
    readMovement(entry, index, walletIndex, categoryIndex),
  );
  const transfers = readArray(raw.transfers, "transfers").map((entry, index) =>
    readTransfer(entry, index, walletIndex),
  );

  const model: ImportModel = {
    source: "snapshot",
    formatVersion,
    wallets,
    categories,
    movements,
    transfers,
    settings: settings ? { ...settings, formatVersion } : null,
    warnings: [],
  };

  return validateImportModel(model);
}

function parseJson(json: string): RecordValue {
  if (typeof json !== "string" || json.trim().length === 0) {
    throw new ImportError("INVALID_SNAPSHOT");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(json);
  } catch (error) {
    throw new ImportError("INVALID_SNAPSHOT", { cause: error });
  }

  return asRecord(parsed) ?? throwInvalidSnapshot();
}

function readSettings(value: unknown): ImportedSettings | null {
  if (value === undefined || value === null) return null;
  const record = asRecord(value) ?? throwInvalidSnapshot();
  const preferredCurrency =
    record.preferredCurrency == null
      ? undefined
      : readCurrency(record.preferredCurrency);
  const language = readLanguage(record.language);
  const theme = readTheme(record.theme);
  const includeInTotalDefault =
    record.includeInTotalDefault == null
      ? undefined
      : readBoolean(record.includeInTotalDefault);

  return {
    formatVersion: 0,
    ...(preferredCurrency ? { preferredCurrency } : {}),
    ...(language ? { language } : {}),
    ...(theme ? { theme } : {}),
    ...(includeInTotalDefault !== undefined ? { includeInTotalDefault } : {}),
  };
}

function readArray(value: unknown, field: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new ImportError("INVALID_SNAPSHOT", { details: field });
  }
  return value;
}
