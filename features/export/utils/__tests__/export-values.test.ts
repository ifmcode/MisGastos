import { describe, expect, it } from "@jest/globals";
import {
  makeCategory,
  makeWallet,
} from "@/features/export/__tests__/export.fixtures";
import {
  accountCurrencyPair,
  amountCell,
  defaultCurrencyPair,
  resolveCategoryName,
  resolveWalletName,
  textCell,
} from "@/features/export/utils/export-values";

describe("export-values", () => {
  describe("resolveWalletName", () => {
    const wallets = [
      makeWallet({ id: "w-1", name: "Cartera principal" }),
      makeWallet({ id: "w-2", name: "" }),
    ];

    it("resolves the stored wallet name", () => {
      expect(resolveWalletName(wallets, "w-1")).toBe("Cartera principal");
    });

    it("falls back to the stored display name", () => {
      expect(resolveWalletName(wallets, "gone", "Cartera antigua")).toBe(
        "Cartera antigua",
      );
    });

    it("returns an empty string when nothing resolves", () => {
      expect(resolveWalletName(wallets, "gone")).toBe("");
    });

    it("never appends a My Finance group", () => {
      expect(resolveWalletName(wallets, "w-1")).not.toContain("|");
    });
  });

  describe("resolveCategoryName", () => {
    const categories = [
      makeCategory({ id: "c-1", name: "Alimentación" }),
      makeCategory({ id: "c-2", name: "Legacy", legacyId: "food" }),
    ];

    it("resolves by document id", () => {
      expect(resolveCategoryName(categories, "c-1", "Sin categoría")).toBe(
        "Alimentación",
      );
    });

    it("resolves by legacy id", () => {
      expect(resolveCategoryName(categories, "food", "Sin categoría")).toBe(
        "Legacy",
      );
    });

    it("uses the translated fallback label when missing", () => {
      expect(resolveCategoryName(categories, "missing", "Sin categoría")).toBe(
        "Sin categoría",
      );
    });
  });

  describe("currency pairs", () => {
    it("fills the default pair only when the currency matches", () => {
      expect(defaultCurrencyPair(12.5, "EUR", "EUR")).toEqual([12.5, "EUR"]);
      expect(defaultCurrencyPair(25, "USD", "EUR")).toEqual(["", ""]);
    });

    it("always fills the account pair with the real currency", () => {
      expect(accountCurrencyPair(25, "USD")).toEqual([25, "USD"]);
    });

    it("rounds both pairs through roundMoney", () => {
      expect(defaultCurrencyPair(10.005, "EUR", "EUR")).toEqual([10.01, "EUR"]);
      expect(accountCurrencyPair(0.1 + 0.2, "EUR")).toEqual([0.3, "EUR"]);
    });
  });

  describe("cell helpers", () => {
    it("returns an empty string for missing text", () => {
      expect(textCell(undefined)).toBe("");
      expect(textCell(null)).toBe("");
      expect(textCell("hola")).toBe("hola");
    });

    it("rounds amounts", () => {
      expect(amountCell(523.4000000000001)).toBe(523.4);
      expect(amountCell(Number.NaN)).toBe(0);
    });
  });
});
