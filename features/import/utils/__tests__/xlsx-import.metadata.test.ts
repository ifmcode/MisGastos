import { describe, expect, it } from "@jest/globals";

import type { SheetRow } from "@/features/import/utils/xlsx-import.workbook";
import {
  parseCategorySheet,
  parseWalletSheet,
} from "@/features/import/utils/xlsx-import.metadata";

function row(cells: unknown[], rowNumber = 2): SheetRow {
  return { row: rowNumber, cells };
}

describe("xlsx metadata sheets", () => {
  it("reads wallet metadata and defaults", () => {
    const [full, minimal] = parseWalletSheet([
      row(["Efectivo", "cash", "eur", true, "12,50", "2026-11-15", "w-1"]),
      row(["Ahorros", "", "USD", "", "", "", ""], 3),
    ]);

    expect(full).toMatchObject({
      id: "w-1",
      name: "Efectivo",
      type: "cash",
      currency: "EUR",
      includeInTotal: true,
      balanceCents: 1250,
      archivedAt: "2026-11-15",
      inferred: false,
    });
    expect(minimal).toMatchObject({
      key: "name:Ahorros",
      type: "other",
      includeInTotal: true,
    });
    expect(minimal.id).toBeUndefined();
    expect(minimal.balanceCents).toBeUndefined();
  });

  it("rejects malformed wallet rows", () => {
    expect(() => parseWalletSheet([row(["", "cash", "EUR"])])).toThrow(
      expect.objectContaining({ code: "INVALID_ROW" }),
    );
    expect(() => parseWalletSheet([row(["Efectivo", "cash", "XXX"])])).toThrow(
      expect.objectContaining({ code: "INVALID_CURRENCY" }),
    );
    expect(() =>
      parseWalletSheet([row(["Efectivo", "cash", "EUR", "quizá"])]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      parseWalletSheet([row(["Efectivo", "cash", "EUR", true, "abc"])]),
    ).toThrow(expect.objectContaining({ code: "INVALID_MONEY" }));
    expect(() =>
      parseWalletSheet([row(["Efectivo", "card", "EUR"])]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
  });

  it("reads category rows and rejects malformed ones", () => {
    const [category] = parseCategorySheet([row(["Comida", "Expense", "c-1"])]);

    expect(category).toMatchObject({
      id: "c-1",
      name: "Comida",
      type: "expense",
      inferred: false,
    });

    expect(() => parseCategorySheet([row(["", "expense"])])).toThrow(
      expect.objectContaining({ code: "INVALID_ROW" }),
    );
    expect(() => parseCategorySheet([row(["Comida", "otro"])])).toThrow(
      expect.objectContaining({ code: "INVALID_ROW" }),
    );
  });
});
