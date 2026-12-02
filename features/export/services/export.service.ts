import type { Transaction } from "@/features/transactions/types/transaction.types";
import type {
  ExportFile,
  ExportRequest,
  ExportSnapshot,
  ExportWorkbook,
} from "../types/export.types";
import { buildExportFileName } from "../utils/export-file-name";
import { resolveExportPeriod } from "../utils/export-range";
import { selectExportData } from "../utils/export-selection";
import {
  buildWorkbookSheets,
  serializeWorkbook,
} from "../utils/export-workbook";
import { ExportServiceError } from "../utils/export.errors";

function isExpense(transaction: Transaction): boolean {
  return transaction.type === "expense";
}

/**
 * Pure XLSX export pipeline: validate, select, assemble and serialize. It never
 * reads from Firestore or React Native, so it runs unchanged in tests and on web.
 */
export class ExportService {
  buildWorkbook(
    snapshot: ExportSnapshot,
    request: ExportRequest,
  ): ExportWorkbook {
    const selection = selectExportData(snapshot, request);

    if (selection.transactions.length === 0 && selection.transfers.length === 0) {
      throw new ExportServiceError("NO_DATA");
    }

    const period = resolveExportPeriod(selection.range, [
      ...selection.transactions.map((transaction) => transaction.date),
      ...selection.transfers.map((transfer) => transfer.date),
    ]);

    const sheets = buildWorkbookSheets({
      expenses: selection.transactions.filter(isExpense),
      incomes: selection.transactions.filter(
        (transaction) => !isExpense(transaction),
      ),
      transfers: selection.transfers,
      // `Carteras` is scope-bound, but wallet names in both data sheets resolve
      // against the whole snapshot so a transfer never loses a counterparty.
      scopeWallets: selection.wallets,
      context: {
        wallets: snapshot.wallets,
        categories: selection.categories,
        settings: snapshot.settings,
        fallbackCategoryLabel: snapshot.fallbackCategoryLabel,
        period,
      },
    });

    return {
      fileName: buildExportFileName({
        accountName: snapshot.accountName,
        scope: request.scope,
        range: selection.range,
        walletName: selection.scopeWallet?.name,
      }),
      sheets,
      rowCount: selection.transactions.length + selection.transfers.length,
    };
  }

  serialize(workbook: ExportWorkbook): string {
    return serializeWorkbook(workbook);
  }

  buildFile(snapshot: ExportSnapshot, request: ExportRequest): ExportFile {
    const workbook = this.buildWorkbook(snapshot, request);

    return {
      fileName: workbook.fileName,
      base64: this.serialize(workbook),
      rowCount: workbook.rowCount,
    };
  }
}
