import { describe, expect, it } from "@jest/globals";
import {
  SAMPLE_REQUEST,
  makeSampleSnapshot,
  makeTransaction,
} from "@/features/export/__tests__/export.fixtures";
import {
  buildSampleWorkbook,
  getSheet,
} from "@/features/export/__tests__/export.test-helpers";

describe("ExportService.buildWorkbook", () => {
  it("mirrors the reference sample workbook", () => {
    const workbook = buildSampleWorkbook();

    expect(workbook.fileName).toBe(
      "misgastos-ana-garcia-todas-2026-11-01_2026-11-30.xlsx",
    );
    expect(workbook.rowCount).toBe(9);
    expect(workbook.sheets.map((sheet) => sheet.name)).toEqual([
      "Gastos",
      "Ingresos",
      "Transferencias",
      "Carteras",
      "Categorías",
      "Ajustes",
    ]);

    const expenses = getSheet(workbook, "Gastos");
    expect(expenses.rows).toHaveLength(6);
    expect(expenses.rows[0]).toEqual([
      "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
    ]);
    expect(expenses.rows[2]).toEqual([
      "2026-11-30",
      "Alimentación",
      "Cartera principal",
      12.5,
      "EUR",
      12.5,
      "EUR",
      "",
      "",
      "",
      "Compra semanal",
      'Pago "especial"',
      "exp-001",
    ]);
    expect(expenses.rows[3]).toEqual([
      "2026-11-29T12:00:00",
      "Alimentación",
      "Ahorros",
      "",
      "",
      25,
      "USD",
      "",
      "",
      "",
      "Cena",
      "Acentos: ñ, á, €\nsegunda línea",
      "exp-002",
    ]);
    expect(expenses.rows.map((row) => row[12])).toEqual([
      undefined,
      "Id",
      "exp-001",
      "exp-002",
      "exp-003",
      "exp-004",
    ]);

    const incomes = getSheet(workbook, "Ingresos");
    expect(incomes.rows).toHaveLength(4);
    expect(incomes.rows[2][10]).toBe("Regalo cumpleaños");
    expect(incomes.rows[2][12]).toBe("inc-002");

    const transfers = getSheet(workbook, "Transferencias");
    expect(transfers.rows).toHaveLength(5);
    expect(transfers.rows[2].slice(0, 7)).toEqual([
      "2026-11-28",
      "Cartera principal",
      "Ahorros",
      100,
      "EUR",
      "",
      "",
    ]);
    expect(transfers.rows[4][7]).toBe("");
    expect(transfers.rows[4][8]).toBe(
      'Comillas "dobles"\nNota de la transferencia',
    );

    const categories = getSheet(workbook, "Categorías");
    expect(categories.rows).toHaveLength(3);
    expect(categories.rows[1]).toEqual(["Alimentación", "expense", "c-1"]);
    expect(categories.rows[2]).toEqual(["Salario", "income", "c-2"]);
  });

  it("writes the optional sheets with their documented values", () => {
    const workbook = buildSampleWorkbook();

    expect(getSheet(workbook, "Carteras").rows).toEqual([
      ["name", "type", "currency", "includeInTotal", "currentBalance", "archivedAt", "id"],
      ["Ahorros", "cash", "EUR", false, 250, "2026-11-15T00:00:00Z", "w-2"],
      ["Cartera principal", "bank", "EUR", true, 523.4, "", "w-1"],
    ]);

    expect(getSheet(workbook, "Ajustes").rows).toEqual([
      ["key", "value"],
      ["formatVersion", "1"],
      ["exportedAt", "2026-12-02T13:51:54Z"],
      ["appVersion", "1.0.0"],
      ["preferredCurrency", "EUR"],
      ["language", "es"],
      ["theme", "system"],
      ["includeInTotalDefault", "true"],
    ]);
  });

  it("keeps archived wallets in all scope", () => {
    const workbook = buildSampleWorkbook();

    expect(getSheet(workbook, "Carteras").rows).toHaveLength(3);
    expect(getSheet(workbook, "Carteras").rows.map((row) => row[0])).toContain(
      "Ahorros",
    );
  });

  it("exports only the selected wallet and the transfers touching it", () => {
    const workbook = buildSampleWorkbook(makeSampleSnapshot(), {
      scope: { kind: "wallet", walletId: "w-2" },
      range: SAMPLE_REQUEST.range,
    });

    expect(workbook.rowCount).toBe(5);
    expect(workbook.fileName).toBe(
      "misgastos-ana-garcia-ahorros-2026-11-01_2026-11-30.xlsx",
    );
    expect(
      getSheet(workbook, "Gastos").rows.slice(2).map((row) => row[12]),
    ).toEqual(["exp-002"]);
    expect(
      getSheet(workbook, "Ingresos").rows.slice(2).map((row) => row[12]),
    ).toEqual(["inc-002"]);
    expect(
      getSheet(workbook, "Transferencias").rows.slice(2).map((row) => row[9]),
    ).toEqual(["tr-001", "tr-002", "tr-003"]);
    // Both counterparties keep their names even though only one wallet is in
    // scope: the transfer row must still be readable and importable.
    expect(
      getSheet(workbook, "Transferencias")
        .rows.slice(2)
        .map((row) => [row[1], row[2]]),
    ).toEqual([
      ["Cartera principal", "Ahorros"],
      ["Ahorros", "Cartera principal"],
      ["Cartera principal", "Ahorros"],
    ]);
    expect(getSheet(workbook, "Carteras").rows).toHaveLength(2);
  });

  it("resolves the missing title bound from the exported records", () => {
    const fromResolved = buildSampleWorkbook(makeSampleSnapshot(), {
      scope: { kind: "all" },
      range: { from: null, to: "2026-11-30" },
    });
    const toResolved = buildSampleWorkbook(makeSampleSnapshot(), {
      scope: { kind: "all" },
      range: { from: "2026-11-15", to: null },
    });

    expect(getSheet(fromResolved, "Gastos").rows[0][0]).toBe(
      "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
    );
    expect(getSheet(toResolved, "Gastos").rows[0][0]).toBe(
      "Lista de gastos para el período entre 15 de noviembre de 2026 y 30 de noviembre de 2026",
    );
  });

  it("uses the fallback category label for a missing category", () => {
    const snapshot = makeSampleSnapshot({
      transactions: [makeTransaction({ categoryId: "missing" })],
      transfers: [],
    });

    const workbook = buildSampleWorkbook(snapshot);

    expect(getSheet(workbook, "Gastos").rows[2][1]).toBe("Sin categoría");
  });
});
