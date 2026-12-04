import { describe, expect, it } from "@jest/globals";

import {
  categoryKeyFor,
  centsToAmount,
  parseAmountCents,
  parseBalanceCents,
  parseDecimalNumber,
  parseImportDate,
  readBooleanCell,
  readCategoryType,
  readCurrencyCode,
  readPipeName,
  readTextCell,
  readWalletType,
  walletKeyFor,
} from "@/features/import/utils/import-values";

describe("import-values", () => {
  describe("parseImportDate", () => {
    it("accepts ISO dates, ISO datetimes and Excel serials", () => {
      expect(parseImportDate("2026-11-30")).toBe("2026-11-30");
      expect(parseImportDate("2026-11-29T12:00:00")).toBe("2026-11-29");
      expect(parseImportDate(46356)).toBe("2026-11-30");
      expect(parseImportDate(46355.5)).toBe("2026-11-29");
      expect(parseImportDate("46356")).toBe("2026-11-30");
    });

    it("rejects invalid values", () => {
      expect(parseImportDate("2026-02-30")).toBeNull();
      expect(parseImportDate("no-date")).toBeNull();
      expect(parseImportDate("")).toBeNull();
      expect(parseImportDate(0)).toBeNull();
      expect(parseImportDate(-5)).toBeNull();
      expect(parseImportDate(null)).toBeNull();
    });
  });

  describe("money", () => {
    it("parses dot and comma decimals", () => {
      expect(parseDecimalNumber("12,5")).toBe(12.5);
      expect(parseDecimalNumber("12.5")).toBe(12.5);
      expect(parseDecimalNumber("1.234,56")).toBe(1234.56);
      expect(parseDecimalNumber("1,234.56")).toBe(1234.56);
      expect(parseDecimalNumber("1.234")).toBe(1234);
      expect(parseDecimalNumber("1,234")).toBe(1234);
      expect(parseDecimalNumber(25)).toBe(25);
    });

    it("rejects malformed amounts", () => {
      expect(parseDecimalNumber("abc")).toBeNull();
      expect(parseDecimalNumber("12,5,6")).toBeNull();
      expect(parseDecimalNumber(Number.NaN)).toBeNull();
      expect(parseDecimalNumber(true)).toBeNull();
    });

    it("returns positive integer cents only", () => {
      expect(parseAmountCents("12,50")).toBe(1250);
      expect(parseAmountCents(0)).toBeNull();
      expect(parseAmountCents(-1)).toBeNull();
      expect(parseAmountCents("abc")).toBeNull();
    });

    it("allows zero and negative balances in cents", () => {
      expect(parseBalanceCents("0")).toBe(0);
      expect(parseBalanceCents("-12,5")).toBe(-1250);
      expect(parseBalanceCents("abc")).toBeNull();
    });

    it("converts cents back to a rounded decimal", () => {
      expect(centsToAmount(1250)).toBe(12.5);
      expect(centsToAmount(999)).toBe(9.99);
    });
  });

  describe("cells", () => {
    it("reads text, pipe names, currency and booleans", () => {
      expect(readTextCell("  hola ")).toBe("hola");
      expect(readTextCell(12)).toBe("12");
      expect(readTextCell(true)).toBe("true");
      expect(readTextCell(null)).toBe("");
      expect(readPipeName("BBVA | Diario")).toBe("BBVA");
      expect(readPipeName(" BBVA ")).toBe("BBVA");
      expect(readCurrencyCode(" eur ")).toBe("EUR");
      expect(readCurrencyCode("XXX")).toBeNull();
      expect(readBooleanCell(true)).toBe(true);
      expect(readBooleanCell("Sí")).toBe(true);
      expect(readBooleanCell("no")).toBe(false);
      expect(readBooleanCell(1)).toBe(true);
      expect(readBooleanCell("maybe")).toBeNull();
    });

    it("recognises the closed wallet and category types", () => {
      expect(readWalletType("Bank")).toBe("bank");
      expect(readWalletType("otro")).toBeNull();
      expect(readCategoryType("income")).toBe("income");
      expect(readCategoryType("otro")).toBeNull();
    });

    it("builds id-first wallet and typed category keys", () => {
      expect(walletKeyFor("w-1", "Efectivo")).toBe("id:w-1");
      expect(walletKeyFor(undefined, " Efectivo ")).toBe("name:Efectivo");
      expect(categoryKeyFor("c-1", "expense", "Comida")).toBe("id:c-1");
      expect(categoryKeyFor(undefined, "income", "Salario")).toBe(
        "name:income:Salario",
      );
    });
  });
});
