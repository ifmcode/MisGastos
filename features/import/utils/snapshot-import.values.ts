import { isCurrencyCode, type CurrencyCode } from "@/shared/constants/currencies";
import { isAppLanguage, type AppLanguage } from "@/shared/types/language.types";
import { isThemePreference } from "@/shared/lib/theme-storage";
import type { CategoryType } from "@/features/categories/types/category.types";
import type { TransactionType } from "@/features/transactions/types/transaction.types";
import type { WalletType } from "@/features/wallets/types/wallet.types";

import { IMPORT_MAX_FORMAT_VERSION } from "../constants/import-layout";
import { ImportError } from "./import.errors";

export type RecordValue = Record<string, unknown>;

export function readFormatVersion(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new ImportError("INVALID_FORMAT_VERSION");
  }
  if (value > IMPORT_MAX_FORMAT_VERSION) {
    throw new ImportError("UNSUPPORTED_VERSION", { details: String(value) });
  }
  return value;
}

export function asRecord(value: unknown): RecordValue | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as RecordValue;
}

export function readString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ImportError("INVALID_SNAPSHOT", { details: field });
  }
  return value.trim();
}

export function readOptionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new ImportError("INVALID_SNAPSHOT");
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function readCents(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new ImportError("INVALID_MONEY", { details: String(value) });
  }
  return value;
}

export function readOptionalCents(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ImportError("INVALID_MONEY", { details: String(value) });
  }
  return value;
}

export function readCurrency(value: unknown): CurrencyCode {
  if (!isCurrencyCode(value)) {
    throw new ImportError("INVALID_CURRENCY", { details: String(value) });
  }
  return value;
}

export function readBoolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new ImportError("INVALID_SNAPSHOT");
  return value;
}

export function readWalletType(value: unknown): WalletType {
  if (value === "cash" || value === "bank" || value === "other") return value;
  throw new ImportError("INVALID_SNAPSHOT", { details: "wallet type" });
}

export function readCategoryType(value: unknown): CategoryType {
  if (value === "expense" || value === "income") return value;
  throw new ImportError("INVALID_SNAPSHOT", { details: "category type" });
}

export function readTransactionType(value: unknown): TransactionType {
  if (value === "expense" || value === "income") return value;
  throw new ImportError("INVALID_SNAPSHOT", { details: "movement type" });
}

export function readLanguage(value: unknown): AppLanguage | undefined {
  if (value === undefined || value === null) return undefined;
  if (!isAppLanguage(value)) throw new ImportError("INVALID_SNAPSHOT");
  return value;
}

export function readTheme(value: unknown) {
  if (value === undefined || value === null) return undefined;
  if (!isThemePreference(value)) throw new ImportError("INVALID_SNAPSHOT");
  return value;
}

export function throwInvalidSnapshot(): never {
  throw new ImportError("INVALID_SNAPSHOT");
}
