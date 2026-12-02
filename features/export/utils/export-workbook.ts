import * as XLSX from "xlsx";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import {
  EXPORT_CATEGORY_HEADERS,
  EXPORT_MOVEMENT_HEADERS,
  EXPORT_SHEET_NAMES,
  EXPORT_SETTINGS_HEADERS,
  EXPORT_TITLE_PREFIXES,
  EXPORT_TRANSFER_HEADERS,
  EXPORT_WALLET_HEADERS,
} from "../constants/export-layout";
import type { ExportSheet, ExportWorkbook } from "../types/export.types";
import {
  buildCategoryRows,
  buildMovementRows,
  buildSettingsRows,
  buildTitleRow,
  buildTransferRows,
  buildWalletRows,
  type ExportRowContext,
} from "./export-rows";

export interface WorkbookSheetsInput {
  expenses: readonly Transaction[];
  incomes: readonly Transaction[];
  transfers: readonly Transfer[];
  /**
   * Wallets written to `Carteras`: every wallet for the all-wallets scope, only
   * the selected one for a wallet scope. Names still resolve against
   * `context.wallets` so a transfer always shows both counterparties.
   */
  scopeWallets: readonly Wallet[];
  context: ExportRowContext;
}

/**
 * Assembles the six sheets in their fixed order: the three mandatory My Finance
 * sheets first, then the optional MisGastos ones. Data sheets keep the row-1
 * title and row-2 headers; the optional sheets start with their headers.
 */
export function buildWorkbookSheets(input: WorkbookSheetsInput): ExportSheet[] {
  const { context } = input;

  return [
    {
      name: EXPORT_SHEET_NAMES.expenses,
      rows: [
        buildTitleRow(EXPORT_TITLE_PREFIXES.expense, context.period),
        [...EXPORT_MOVEMENT_HEADERS],
        ...buildMovementRows(input.expenses, context),
      ],
    },
    {
      name: EXPORT_SHEET_NAMES.incomes,
      rows: [
        buildTitleRow(EXPORT_TITLE_PREFIXES.income, context.period),
        [...EXPORT_MOVEMENT_HEADERS],
        ...buildMovementRows(input.incomes, context),
      ],
    },
    {
      name: EXPORT_SHEET_NAMES.transfers,
      rows: [
        buildTitleRow(EXPORT_TITLE_PREFIXES.transfer, context.period),
        [...EXPORT_TRANSFER_HEADERS],
        ...buildTransferRows(input.transfers, context),
      ],
    },
    {
      name: EXPORT_SHEET_NAMES.wallets,
      rows: [[...EXPORT_WALLET_HEADERS], ...buildWalletRows(input.scopeWallets)],
    },
    {
      name: EXPORT_SHEET_NAMES.categories,
      rows: [
        [...EXPORT_CATEGORY_HEADERS],
        ...buildCategoryRows(context.categories),
      ],
    },
    {
      name: EXPORT_SHEET_NAMES.settings,
      rows: [
        [...EXPORT_SETTINGS_HEADERS],
        ...buildSettingsRows(context.settings),
      ],
    },
  ];
}

/** Serializes the workbook model to a base64 XLSX payload (node-safe). */
export function serializeWorkbook(workbook: ExportWorkbook): string {
  const spreadsheet = XLSX.utils.book_new();

  for (const sheet of workbook.sheets) {
    XLSX.utils.book_append_sheet(
      spreadsheet,
      XLSX.utils.aoa_to_sheet(sheet.rows),
      sheet.name,
    );
  }

  return XLSX.write(spreadsheet, { type: "base64", bookType: "xlsx" });
}
