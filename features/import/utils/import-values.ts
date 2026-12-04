import {
  isCurrencyCode,
  type CurrencyCode,
} from "@/shared/constants/currencies";
import type { CategoryType } from "@/features/categories/types/category.types";
import type { WalletType } from "@/features/wallets/types/wallet.types";

export {
  centsToAmount,
  parseAmountCents,
  parseBalanceCents,
  parseDecimalNumber,
} from "./import-money";
export { parseImportDate } from "./import-dates";

/** Trims text cells; numbers and booleans become their string form. */
export function readTextCell(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  return "";
}

/** `"<name> | <group>"` keeps the left side; a plain name stays untouched. */
export function readPipeName(value: unknown): string {
  return readTextCell(value).split("|")[0].trim();
}

export function isBlankCell(value: unknown): boolean {
  return value === null || value === undefined || readTextCell(value) === "";
}

export function readCurrencyCode(value: unknown): CurrencyCode | null {
  const text = readTextCell(value).toUpperCase();
  return isCurrencyCode(text) ? text : null;
}

export function readBooleanCell(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (value === 1) return true;
    if (value === 0) return false;
    return null;
  }
  if (typeof value !== "string") return null;

  const text = value.trim().toLowerCase();
  if (["true", "1", "sí", "si", "yes"].includes(text)) return true;
  if (["false", "0", "no"].includes(text)) return false;
  return null;
}

export function readWalletType(value: unknown): WalletType | null {
  const text = readTextCell(value).toLowerCase();
  return text === "cash" || text === "bank" || text === "other" ? text : null;
}

export function readCategoryType(value: unknown): CategoryType | null {
  const text = readTextCell(value).toLowerCase();
  return text === "expense" || text === "income" ? text : null;
}

/** Wallet keys are id-first so a renamed display name cannot break choices. */
export function walletKeyFor(id: string | undefined, name: string): string {
  return id ? `id:${id}` : `name:${name.trim()}`;
}

/**
 * Categories include the type in the key: two app categories may share a name
 * with different types, and inferred external categories must not merge.
 */
export function categoryKeyFor(
  id: string | undefined,
  type: CategoryType,
  name: string,
): string {
  return id ? `id:${id}` : `name:${type}:${name.trim()}`;
}
