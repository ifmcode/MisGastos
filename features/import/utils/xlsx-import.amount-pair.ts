import type { CurrencyCode } from "@/shared/constants/currencies";
import { ImportError } from "./import.errors";
import { isBlankCell, parseAmountCents, readCurrencyCode } from "./import-values";

export interface AmountPair {
  amountCents: number;
  currency: CurrencyCode;
}

/** Prefers the account pair, then the default pair; never the third pair. */
export function readAmountPair(cells: unknown[], row: number): AmountPair {
  if (!isBlankCell(cells[5])) {
    return readPair(cells[5], cells[6], row);
  }

  if (!isBlankCell(cells[3])) {
    return readPair(cells[3], cells[4], row);
  }

  throw new ImportError("INVALID_MONEY", { row });
}

export function readPair(
  amountCell: unknown,
  currencyCell: unknown,
  row: number,
): AmountPair {
  const amountCents = parseAmountCents(amountCell);
  if (amountCents === null) throw new ImportError("INVALID_MONEY", { row });

  const currency = readCurrencyCode(currencyCell);
  if (!currency) throw new ImportError("INVALID_CURRENCY", { row });

  return { amountCents, currency };
}
