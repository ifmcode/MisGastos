import { describe, expect, it } from "@jest/globals";

import {
  parseMovementRow,
  parseTransferRow,
} from "@/features/import/utils/xlsx-import.rows";

function movementCells(overrides: Partial<Record<number, unknown>> = {}): unknown[] {
  const cells: unknown[] = [
    "2026-11-10",
    "Comida",
    "BBVA | Diario",
    null,
    null,
    12.5,
    "EUR",
    null,
    null,
    null,
    "Compra",
    "Nota",
    "m-1",
  ];

  for (const [index, value] of Object.entries(overrides)) {
    cells[Number(index)] = value;
  }

  return cells;
}

function transferCells(
  overrides: Partial<Record<number, unknown>> = {},
): unknown[] {
  const cells: unknown[] = [
    "2026-11-10",
    "BBVA | Diario",
    "Ahorros",
    10,
    "EUR",
    null,
    null,
    "",
    "Nota",
    "tr-1",
  ];

  for (const [index, value] of Object.entries(overrides)) {
    cells[Number(index)] = value;
  }

  return cells;
}

describe("xlsx data rows", () => {
  it("parses a movement with account pair, pipe name, notes and id", () => {
    expect(parseMovementRow({ row: 3, cells: movementCells() }, "expense", "Gastos"))
      .toMatchObject({
        key: "id:m-1",
        id: "m-1",
        type: "expense",
        amountCents: 1250,
        currency: "EUR",
        date: "2026-11-10",
        walletName: "BBVA",
        categoryName: "Comida",
        concept: "Compra",
        notes: "Nota",
      });
  });

  it("falls back to the default pair and to the category as concept", () => {
    const row = parseMovementRow(
      {
        row: 4,
        cells: movementCells({
          3: 5,
          4: "USD",
          5: null,
          6: null,
          10: "",
          11: null,
          12: null,
        }),
      },
      "income",
      "Ingresos",
    );

    expect(row.amountCents).toBe(500);
    expect(row.currency).toBe("USD");
    expect(row.key).toBe("row:Ingresos:4");
    expect(row.concept).toBe("Comida");
    expect(row.notes).toBeUndefined();
  });

  it("rejects malformed movements", () => {
    expect(() =>
      parseMovementRow({ row: 3, cells: movementCells({ 0: "x" }) }, "expense", "Gastos"),
    ).toThrow(expect.objectContaining({ code: "INVALID_DATE" }));
    expect(() =>
      parseMovementRow({ row: 3, cells: movementCells({ 2: "" }) }, "expense", "Gastos"),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      parseMovementRow({ row: 3, cells: movementCells({ 1: "" }) }, "expense", "Gastos"),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
  });

  it("parses a transfer and warns only when the incoming pair differs", () => {
    const same = parseTransferRow({ row: 3, cells: transferCells({ 5: 10, 6: "EUR" }) });
    const different = parseTransferRow({
      row: 4,
      cells: transferCells({ 5: 11, 6: "USD" }),
    });

    expect(same.transfer).toMatchObject({
      key: "id:tr-1",
      fromWalletName: "BBVA",
      toWalletName: "Ahorros",
      amountCents: 1000,
      notes: "Nota",
    });
    expect(same.warnings).toEqual([]);
    expect(different.warnings[0]).toMatchObject({
      code: "INCOMING_TRANSFER_AMOUNT_MISMATCH",
      row: 4,
    });
  });

  it("rejects malformed transfers", () => {
    expect(() =>
      parseTransferRow({ row: 3, cells: transferCells({ 0: "x" }) }),
    ).toThrow(expect.objectContaining({ code: "INVALID_DATE" }));
    expect(() =>
      parseTransferRow({ row: 3, cells: transferCells({ 1: "" }) }),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      parseTransferRow({ row: 3, cells: transferCells({ 2: "BBVA" }) }),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      parseTransferRow({ row: 3, cells: transferCells({ 3: "abc" }) }),
    ).toThrow(expect.objectContaining({ code: "INVALID_MONEY" }));
    expect(() =>
      parseTransferRow({ row: 3, cells: transferCells({ 4: "XXX" }) }),
    ).toThrow(expect.objectContaining({ code: "INVALID_CURRENCY" }));
  });
});
