import { describe, expect, it } from "@jest/globals";
import {
  makeSettings,
  makeTransaction,
  sampleCategories,
  sampleWallets,
} from "@/features/export/__tests__/export.fixtures";
import { EXPORT_TITLE_PREFIXES } from "@/features/export/constants/export-layout";
import {
  buildMovementRows,
  buildTitleRow,
  type ExportRowContext,
} from "@/features/export/utils/export-rows";

function buildContext(
  overrides: Partial<ExportRowContext> = {},
): ExportRowContext {
  return {
    wallets: sampleWallets,
    categories: sampleCategories,
    settings: makeSettings(),
    fallbackCategoryLabel: "Sin categoría",
    period: { from: "2026-11-01", to: "2026-11-30" },
    ...overrides,
  };
}

describe("buildTitleRow", () => {
  it("writes the My Finance period title", () => {
    expect(
      buildTitleRow(EXPORT_TITLE_PREFIXES.expense, {
        from: "2026-11-01",
        to: "2026-11-30",
      }),
    ).toEqual([
      "Lista de gastos para el período entre 1 de noviembre de 2026 y 30 de noviembre de 2026",
    ]);
  });

  it("writes the resolved period when a bound was empty", () => {
    expect(
      buildTitleRow(EXPORT_TITLE_PREFIXES.transfer, {
        from: "2026-10-24",
        to: "2026-11-30",
      }),
    ).toEqual([
      "Lista de transferencias para el período entre 24 de octubre de 2026 y 30 de noviembre de 2026",
    ]);
  });
});

describe("buildMovementRows", () => {
  it("maps all thirteen cells when the currency matches the preferred one", () => {
    const transaction = makeTransaction({
      id: "exp-001",
      date: "2026-11-30",
      amount: 12.5,
      currency: "EUR",
      walletId: "w-1",
      categoryId: "c-1",
      concept: "Compra semanal",
      notes: 'Pago "especial"',
    });

    const [row] = buildMovementRows([transaction], buildContext());

    expect(row).toEqual([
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
  });

  it("leaves the default pair empty without converting a foreign currency", () => {
    const transaction = makeTransaction({
      amount: 25,
      currency: "USD",
      walletId: "w-2",
    });

    const [row] = buildMovementRows([transaction], buildContext());

    expect(row.slice(3, 7)).toEqual(["", "", 25, "USD"]);
  });

  it("fills the default pair when the movement currency is the preferred one", () => {
    const transaction = makeTransaction({
      amount: 25,
      currency: "USD",
      walletId: "w-2",
    });

    const [row] = buildMovementRows(
      [transaction],
      buildContext({ settings: makeSettings({ preferredCurrency: "USD" }) }),
    );

    expect(row.slice(3, 7)).toEqual([25, "USD", 25, "USD"]);
  });

  it("falls back to the stored wallet name, then to an empty cell", () => {
    const orphan = makeTransaction({
      walletId: "gone",
      walletName: "Cartera antigua",
    });
    const anonymous = makeTransaction({ walletId: "gone" });

    const rows = buildMovementRows([orphan, anonymous], buildContext());

    expect(rows[0][2]).toBe("Cartera antigua");
    expect(rows[1][2]).toBe("");
    expect(rows[0][2]).not.toContain("|");
  });

  it("uses the fallback category label when the category is missing", () => {
    const transaction = makeTransaction({ categoryId: "missing" });

    const [row] = buildMovementRows([transaction], buildContext());

    expect(row[1]).toBe("Sin categoría");
  });

  it("keeps Etiquetas empty, prefers empty notes and appends the id", () => {
    const transaction = makeTransaction({
      id: "t-9",
      notes: undefined,
      concept: "Concepto",
    });

    const [row] = buildMovementRows([transaction], buildContext());

    expect(row[9]).toBe("");
    expect(row[11]).toBe("");
    expect(row[10]).toBe("Concepto");
    expect(row[12]).toBe("t-9");
  });

  it("rounds amounts and writes the ISO date unchanged", () => {
    const transaction = makeTransaction({
      date: "2026-11-29T12:00:00",
      amount: 10.005,
    });

    const [row] = buildMovementRows([transaction], buildContext());

    expect(row[0]).toBe("2026-11-29T12:00:00");
    expect(row[5]).toBe(10.01);
    expect(row[3]).toBe(10.01);
  });
});
