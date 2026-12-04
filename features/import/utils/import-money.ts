import * as XLSX from "xlsx";

import { roundMoney } from "@/shared/utils/money";

/**
 * Parses a decimal amount with comma or dot, using the last separator as the
 * decimal one when both appear. Always rounded through `roundMoney`.
 */
export function parseDecimalNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? roundMoney(value) : null;
  }

  if (typeof value !== "string") return null;

  const text = value.trim().replace(/\s/g, "");
  if (text.length === 0) return null;

  const hasComma = text.includes(",");
  const hasDot = text.includes(".");
  let normalized = text;

  if (hasComma && hasDot) {
    const decimalSeparator = text.lastIndexOf(",") > text.lastIndexOf(".") ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    normalized = text.split(thousandsSeparator).join("");
    if (decimalSeparator === ",") normalized = normalized.replace(",", ".");
  } else if (hasComma) {
    normalized = normalizeSingleSeparator(text, ",");
  } else if (hasDot) {
    normalized = normalizeSingleSeparator(text, ".");
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? roundMoney(parsed) : null;
}

function normalizeSingleSeparator(text: string, separator: string): string {
  const parts = text.split(separator);

  if (parts.length > 1 && parts.every((part) => /^\d+$/.test(part))) {
    const firstGroup = parts[0];
    const rest = parts.slice(1);
    const looksGrouped =
      firstGroup.length >= 1 &&
      firstGroup.length <= 3 &&
      rest.every((part) => part.length === 3);

    if (looksGrouped) return parts.join("");
    if (parts.length > 2) return text;
  }

  return separator === "," ? text.replace(",", ".") : text;
}

/** Positive amount converted to integer cents; `null` when invalid or <= 0. */
export function parseAmountCents(value: unknown): number | null {
  const amount = parseDecimalNumber(value);
  if (amount === null || amount <= 0) return null;
  return Math.round(amount * 100);
}

/** Any finite decimal (balances may be zero or negative) to integer cents. */
export function parseBalanceCents(value: unknown): number | null {
  const amount = parseDecimalNumber(value);
  if (amount === null) return null;
  return Math.round(amount * 100);
}

export function centsToAmount(cents: number): number {
  return roundMoney(cents / 100);
}
