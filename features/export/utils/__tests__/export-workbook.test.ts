import { describe, expect, it } from "@jest/globals";
import * as XLSX from "xlsx";
import {
  makeSettings,
  sampleCategories,
  sampleExpenses,
  sampleIncomes,
  sampleTransfers,
  sampleWallets,
} from "@/features/export/__tests__/export.fixtures";
import {
  EXPORT_CATEGORY_HEADERS,
  EXPORT_MOVEMENT_HEADERS,
  EXPORT_SETTINGS_HEADERS,
  EXPORT_TRANSFER_HEADERS,
  EXPORT_WALLET_HEADERS,
} from "@/features/export/constants/export-layout";
import type { ExportRowContext } from "@/features/export/utils/export-rows";
import {
  buildWorkbookSheets,
  serializeWorkbook,
} from "@/features/export/utils/export-workbook";

const context: ExportRowContext = {
  wallets: sampleWallets,
  categories: sampleCategories,
  settings: makeSettings(),
  fallbackCategoryLabel: "Sin categoría",
  period: { from: "2026-11-01", to: "2026-11-30" },
};

function buildSheets() {
  return buildWorkbookSheets({
    expenses: sampleExpenses,
    incomes: sampleIncomes,
    transfers: sampleTransfers,
    scopeWallets: sampleWallets,
    context,
  });
}

function serialize(): string {
  return serializeWorkbook({
    fileName: "misgastos-ana-garcia-todas-2026-11-01_2026-11-30.xlsx",
    sheets: buildSheets(),
    rowCount: 9,
  });
}

function readSheetRows(base64: string, name: string): unknown[][] {
  const workbook = XLSX.read(base64, { type: "base64" });
  const sheet = workbook.Sheets[name];
  expect(sheet).toBeDefined();
  return XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true });
}

describe("export-workbook", () => {
  describe("buildWorkbookSheets", () => {
    it("returns the six sheets in the contract order", () => {
      expect(buildSheets().map((sheet) => sheet.name)).toEqual([
        "Gastos",
        "Ingresos",
        "Transferencias",
        "Carteras",
        "Categorías",
        "Ajustes",
      ]);
    });

    it("writes the title in row 1, the headers in row 2 and data from row 3", () => {
      const [expenses, incomes, transfers] = buildSheets();

      expect(expenses.rows[0]).toEqual([
        "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
      ]);
      expect(expenses.rows[1]).toEqual([...EXPORT_MOVEMENT_HEADERS]);
      expect(expenses.rows[2][12]).toBe("exp-001");
      expect(incomes.rows[0][0]).toContain("Lista de ingresos");
      expect(incomes.rows[2][12]).toBe("inc-001");
      expect(transfers.rows[0][0]).toContain("Lista de transferencias");
      expect(transfers.rows[1]).toEqual([...EXPORT_TRANSFER_HEADERS]);
      expect(transfers.rows[2][9]).toBe("tr-001");
    });

    it("starts the optional sheets with their headers", () => {
      const [, , , wallets, categories, settings] = buildSheets();

      expect(wallets.rows[0]).toEqual([...EXPORT_WALLET_HEADERS]);
      expect(wallets.rows).toHaveLength(3);
      expect(categories.rows[0]).toEqual([...EXPORT_CATEGORY_HEADERS]);
      expect(categories.rows).toHaveLength(3);
      expect(settings.rows[0]).toEqual([...EXPORT_SETTINGS_HEADERS]);
      expect(settings.rows).toHaveLength(8);
    });
  });

  describe("serializeWorkbook", () => {
    it("produces a readable XLSX payload with every sheet", () => {
      const base64 = serialize();
      const workbook = XLSX.read(base64, { type: "base64" });

      expect(typeof base64).toBe("string");
      expect(base64.length).toBeGreaterThan(0);
      expect(workbook.SheetNames).toEqual([
        "Gastos",
        "Ingresos",
        "Transferencias",
        "Carteras",
        "Categorías",
        "Ajustes",
      ]);
    });

    it("keeps ISO dates as text instead of Excel serial numbers", () => {
      const rows = readSheetRows(serialize(), "Gastos");

      expect(rows[2][0]).toBe("2026-11-30");
      expect(typeof rows[2][0]).toBe("string");
      expect(rows[3][0]).toBe("2026-11-29T12:00:00");
    });

    it("keeps amounts numeric and currency codes as text", () => {
      const rows = readSheetRows(serialize(), "Gastos");

      expect(rows[2][3]).toBe(12.5);
      expect(typeof rows[2][5]).toBe("number");
      expect(rows[2][6]).toBe("EUR");
      expect(rows[3][5]).toBe(25);
      expect(rows[3][6]).toBe("USD");
    });

    it("preserves quotes, newlines and non-ASCII text", () => {
      const rows = readSheetRows(serialize(), "Gastos");

      expect(rows[2][10]).toBe("Compra semanal");
      expect(rows[2][11]).toBe('Pago "especial"');
      expect(rows[3][11]).toBe("Acentos: ñ, á, €\nsegunda línea");
    });

    it("preserves the transfer comment and the boolean wallet flag", () => {
      const base64 = serialize();
      const transfers = readSheetRows(base64, "Transferencias");
      const wallets = readSheetRows(base64, "Carteras");

      expect(transfers[4][7]).toBe("");
      expect(transfers[4][8]).toBe(
        'Comillas "dobles"\nNota de la transferencia',
      );
      expect(wallets[1][3]).toBe(true);
      expect(wallets[1][4]).toBe(523.4);
      expect(wallets[2][3]).toBe(false);
      expect(wallets[2][4]).toBe(250);
      expect(wallets[2][5]).toBe("2026-11-15T00:00:00Z");
    });
  });
});
