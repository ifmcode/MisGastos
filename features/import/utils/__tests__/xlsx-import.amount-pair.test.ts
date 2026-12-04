import { describe, expect, it } from "@jest/globals";

import {
  readAmountPair,
  readPair,
} from "@/features/import/utils/xlsx-import.amount-pair";

function cells(
  defaultAmount: unknown = null,
  defaultCurrency: unknown = null,
  accountAmount: unknown = null,
  accountCurrency: unknown = null,
): unknown[] {
  return [
    "2026-11-10",
    "Comida",
    "Efectivo",
    defaultAmount,
    defaultCurrency,
    accountAmount,
    accountCurrency,
    "9,1",
    "MXN",
    "",
    "Compra",
  ];
}

describe("xlsx amount pairs", () => {
  it("prefers the account pair and ignores the third pair", () => {
    expect(readAmountPair(cells(12.5, "EUR", 25, "USD"), 2)).toEqual({
      amountCents: 2500,
      currency: "USD",
    });
  });

  it("falls back to the default pair when the account pair is empty", () => {
    expect(readAmountPair(cells(12.5, "EUR", "", ""), 2)).toEqual({
      amountCents: 1250,
      currency: "EUR",
    });
  });

  it("rejects missing money and invalid currency", () => {
    expect(() => readAmountPair(cells(), 2)).toThrow(
      expect.objectContaining({ code: "INVALID_MONEY" }),
    );
    expect(() => readPair("abc", "EUR", 2)).toThrow(
      expect.objectContaining({ code: "INVALID_MONEY" }),
    );
    expect(() => readPair(12.5, "XXX", 2)).toThrow(
      expect.objectContaining({ code: "INVALID_CURRENCY" }),
    );
  });
});
