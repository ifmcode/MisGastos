import type { TransactionType } from "@/features/transactions/types/transaction.types";
import type { CurrencyCode } from "@/shared/constants/currencies";

import type { ImportWarning } from "../types/import.types";
import type { SheetRow } from "./xlsx-import.workbook";
import { ImportError } from "./import.errors";
import { readAmountPair, readPair } from "./xlsx-import.amount-pair";
import {
  isBlankCell,
  parseAmountCents,
  parseImportDate,
  readCurrencyCode,
  readPipeName,
  readTextCell,
} from "./import-values";

export interface RawMovement {
  key: string;
  id?: string;
  type: TransactionType;
  amountCents: number;
  currency: CurrencyCode;
  date: string;
  walletName: string;
  categoryName: string;
  concept: string;
  notes?: string;
  row: number;
}

export interface RawTransfer {
  key: string;
  id?: string;
  amountCents: number;
  currency: CurrencyCode;
  date: string;
  fromWalletName: string;
  toWalletName: string;
  notes?: string;
  row: number;
}

export function parseMovementRow(
  { cells, row }: SheetRow,
  type: TransactionType,
  sheetName: string,
): RawMovement {
  const date = parseImportDate(cells[0]);
  if (!date) throw new ImportError("INVALID_DATE", { row });

  const walletName = readPipeName(cells[2]);
  if (walletName.length === 0) {
    throw new ImportError("INVALID_ROW", { row, details: "wallet" });
  }

  const categoryName = readTextCell(cells[1]);
  if (categoryName.length === 0) {
    throw new ImportError("INVALID_ROW", { row, details: "category" });
  }

  const pair = readAmountPair(cells, row);
  const id = readTextCell(cells[12]) || undefined;
  const notes = readTextCell(cells[11]) || undefined;
  const concept = readTextCell(cells[10]) || categoryName;

  return {
    key: id ? `id:${id}` : `row:${sheetName}:${row}`,
    ...(id ? { id } : {}),
    type,
    amountCents: pair.amountCents,
    currency: pair.currency,
    date,
    walletName,
    categoryName,
    concept,
    ...(notes ? { notes } : {}),
    row,
  };
}

export function parseTransferRow(
  { cells, row }: SheetRow,
): { transfer: RawTransfer; warnings: ImportWarning[] } {
  const date = parseImportDate(cells[0]);
  if (!date) throw new ImportError("INVALID_DATE", { row });

  const fromWalletName = readPipeName(cells[1]);
  const toWalletName = readPipeName(cells[2]);

  if (fromWalletName.length === 0 || toWalletName.length === 0) {
    throw new ImportError("INVALID_ROW", { row, details: "wallets" });
  }
  if (fromWalletName === toWalletName) {
    throw new ImportError("INVALID_ROW", { row, details: "same wallet" });
  }

  const pair = readPair(cells[3], cells[4], row);
  const warnings = incomingWarnings(cells, pair, row);
  const id = readTextCell(cells[9]) || undefined;
  const notes = readTextCell(cells[8]) || undefined;

  return {
    transfer: {
      key: id ? `id:${id}` : `row:Transferencias:${row}`,
      ...(id ? { id } : {}),
      amountCents: pair.amountCents,
      currency: pair.currency,
      date,
      fromWalletName,
      toWalletName,
      ...(notes ? { notes } : {}),
      row,
    },
    warnings,
  };
}

function incomingWarnings(
  cells: unknown[],
  outgoing: { amountCents: number; currency: string },
  row: number,
): ImportWarning[] {
  if (isBlankCell(cells[5])) return [];

  const incomingCents = parseAmountCents(cells[5]);
  const incomingCurrency = readCurrencyCode(cells[6]);

  if (
    incomingCents !== outgoing.amountCents ||
    (incomingCurrency !== null && incomingCurrency !== outgoing.currency)
  ) {
    return [
      {
        code: "INCOMING_TRANSFER_AMOUNT_MISMATCH",
        row,
        value: `${readTextCell(cells[5])} ${readTextCell(cells[6])}`.trim(),
      },
    ];
  }

  return [];
}
