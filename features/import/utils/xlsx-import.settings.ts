import { isAppLanguage } from "@/shared/types/language.types";
import { isThemePreference } from "@/shared/lib/theme-storage";

import {
  IMPORT_MAX_FORMAT_VERSION,
  IMPORT_SETTINGS_KEYS,
} from "../constants/import-layout";
import type { ImportedSettings } from "../types/import.types";
import type { SheetRow } from "./xlsx-import.workbook";
import { ImportError } from "./import.errors";
import { readBooleanCell, readCurrencyCode, readTextCell } from "./import-values";

/** `Ajustes` is a key/value sheet; unknown keys are ignored by contract. */
export function parseSettingsSheet(rows: readonly SheetRow[]): ImportedSettings {
  const values = new Map<string, string>();

  for (const { cells } of rows) {
    const key = readTextCell(cells[0]);
    if (key.length > 0) values.set(key, readTextCell(cells[1]));
  }

  const formatVersion = parseFormatVersion(
    values.get(IMPORT_SETTINGS_KEYS.formatVersion),
  );
  const preferredCurrency = optionalCurrency(
    values.get(IMPORT_SETTINGS_KEYS.preferredCurrency),
  );
  const language = optionalLanguage(values.get(IMPORT_SETTINGS_KEYS.language));
  const theme = optionalTheme(values.get(IMPORT_SETTINGS_KEYS.theme));
  const includeInTotalDefault = optionalBoolean(
    values.get(IMPORT_SETTINGS_KEYS.includeInTotalDefault),
  );

  return {
    formatVersion,
    ...optionalText(values, IMPORT_SETTINGS_KEYS.exportedAt, "exportedAt"),
    ...optionalText(values, IMPORT_SETTINGS_KEYS.appVersion, "appVersion"),
    ...(preferredCurrency ? { preferredCurrency } : {}),
    ...(language ? { language } : {}),
    ...(theme ? { theme } : {}),
    ...(includeInTotalDefault !== undefined ? { includeInTotalDefault } : {}),
  };
}

function parseFormatVersion(raw: string | undefined): number {
  if (raw === undefined || raw.length === 0) {
    throw new ImportError("INVALID_FORMAT_VERSION");
  }
  if (!/^\d+$/.test(raw)) {
    throw new ImportError("INVALID_FORMAT_VERSION", { details: raw });
  }

  const version = Number(raw);

  if (!Number.isSafeInteger(version)) {
    throw new ImportError("INVALID_FORMAT_VERSION", { details: raw });
  }
  if (version > IMPORT_MAX_FORMAT_VERSION) {
    throw new ImportError("UNSUPPORTED_VERSION", { details: raw });
  }

  return version;
}

function optionalCurrency(raw: string | undefined) {
  if (!raw) return null;
  const currency = readCurrencyCode(raw);
  if (!currency) throw new ImportError("INVALID_SETTINGS", { details: raw });
  return currency;
}

function optionalLanguage(raw: string | undefined) {
  if (!raw) return null;
  if (!isAppLanguage(raw)) {
    throw new ImportError("INVALID_SETTINGS", { details: raw });
  }
  return raw;
}

function optionalTheme(raw: string | undefined) {
  if (!raw) return null;
  if (!isThemePreference(raw)) {
    throw new ImportError("INVALID_SETTINGS", { details: raw });
  }
  return raw;
}

function optionalBoolean(raw: string | undefined): boolean | undefined {
  if (!raw) return undefined;
  const parsed = readBooleanCell(raw);
  if (parsed === null) {
    throw new ImportError("INVALID_SETTINGS", { details: raw });
  }
  return parsed;
}

function optionalText(
  values: Map<string, string>,
  key: string,
  field: "exportedAt" | "appVersion",
): Partial<ImportedSettings> {
  const value = values.get(key);
  return value ? { [field]: value } : {};
}
