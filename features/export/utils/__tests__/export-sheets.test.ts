import { describe, expect, it } from "@jest/globals";
import {
  makeCategory,
  makeSettings,
  makeTransfer,
  makeWallet,
  sampleCategories,
  sampleWallets,
} from "@/features/export/__tests__/export.fixtures";
import {
  buildCategoryRows,
  buildSettingsRows,
  buildTransferRows,
  buildWalletRows,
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

describe("buildTransferRows", () => {
  it("fills the outgoing pair, leaves the incoming pair empty and keeps notes in Notas", () => {
    const transfer = makeTransfer({
      id: "tr-001",
      date: "2026-11-28",
      fromWalletId: "w-1",
      toWalletId: "w-2",
      amount: 100,
      currency: "EUR",
      notes: "Ahorro mensual",
    });

    const [row] = buildTransferRows([transfer], buildContext());

    expect(row).toEqual([
      "2026-11-28",
      "Cartera principal",
      "Ahorros",
      100,
      "EUR",
      "",
      "",
      "",
      "Ahorro mensual",
      "tr-001",
    ]);
  });

  it("falls back to the stored wallet display names", () => {
    const transfer = makeTransfer({
      fromWalletId: "gone",
      toWalletId: "gone-too",
      fromWalletName: "Origen",
      toWalletName: "Destino",
    });

    const [row] = buildTransferRows([transfer], buildContext());

    expect(row[1]).toBe("Origen");
    expect(row[2]).toBe("Destino");
  });

  it("writes empty cells when neither wallet nor notes resolve", () => {
    const transfer = makeTransfer({
      fromWalletId: "gone",
      toWalletId: "gone-too",
      notes: undefined,
    });

    const [row] = buildTransferRows([transfer], buildContext());

    expect(row[1]).toBe("");
    expect(row[2]).toBe("");
    expect(row[7]).toBe("");
    expect(row[8]).toBe("");
  });
});

describe("buildWalletRows", () => {
  it("writes metadata with a real boolean and an empty archive date", () => {
    const wallet = makeWallet({
      id: "w-1",
      name: "Cartera principal",
      type: "bank",
      currency: "EUR",
      includeInTotal: true,
      balance: 523.4000000000001,
    });

    expect(buildWalletRows([wallet])).toEqual([
      ["Cartera principal", "bank", "EUR", true, 523.4, "", "w-1"],
    ]);
  });

  it("writes the archive timestamp when the wallet is archived", () => {
    const wallet = makeWallet({
      includeInTotal: false,
      archivedAt: "2026-11-15T00:00:00Z",
    });

    const [row] = buildWalletRows([wallet]);

    expect(row[3]).toBe(false);
    expect(row[5]).toBe("2026-11-15T00:00:00Z");
  });
});

describe("buildCategoryRows", () => {
  it("writes name, type and id", () => {
    const category = makeCategory({
      id: "c-1",
      name: "Alimentación",
      type: "expense",
    });

    expect(buildCategoryRows([category])).toEqual([
      ["Alimentación", "expense", "c-1"],
    ]);
  });
});

describe("buildSettingsRows", () => {
  it("writes the documented keys in order with string values", () => {
    expect(buildSettingsRows(makeSettings())).toEqual([
      ["formatVersion", "1"],
      ["exportedAt", "2026-12-02T13:51:54Z"],
      ["appVersion", "1.0.0"],
      ["preferredCurrency", "EUR"],
      ["language", "es"],
      ["theme", "system"],
      ["includeInTotalDefault", "true"],
    ]);
  });

  it("writes includeInTotalDefault as a string boolean", () => {
    const rows = buildSettingsRows(
      makeSettings({ includeInTotalDefault: false }),
    );

    expect(rows[rows.length - 1]).toEqual(["includeInTotalDefault", "false"]);
  });
});
