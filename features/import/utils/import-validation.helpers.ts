import { isCurrencyCode } from "@/shared/constants/currencies";
import { parseDateInput } from "@/shared/utils/date";

import type { ImportWarning } from "../types/import.types";
import { ImportError } from "./import.errors";

export function assertUniqueKey(seen: Set<string>, key: string): void {
  if (seen.has(key)) {
    throw new ImportError("DUPLICATE_ID", { details: key });
  }
  seen.add(key);
}

export function assertUniqueId(seen: Set<string>, id: string | undefined): void {
  if (!id) return;
  if (seen.has(id)) {
    throw new ImportError("DUPLICATE_ID", { details: id });
  }
  seen.add(id);
}

export function assertMoney(cents: number): void {
  if (!Number.isInteger(cents) || cents <= 0) {
    throw new ImportError("INVALID_MONEY", { details: String(cents) });
  }
}

export function assertCurrency(currency: string): void {
  if (!isCurrencyCode(currency)) {
    throw new ImportError("INVALID_CURRENCY", { details: currency });
  }
}

export function assertDate(date: string): void {
  if (!parseDateInput(date)) {
    throw new ImportError("INVALID_DATE", { details: date });
  }
}

export function dedupeWarnings(
  warnings: readonly ImportWarning[],
): ImportWarning[] {
  const seen = new Set<string>();

  return warnings.filter((warning) => {
    const key = `${warning.code}|${warning.row ?? ""}|${warning.value ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
