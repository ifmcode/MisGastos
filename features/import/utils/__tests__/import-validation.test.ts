import { describe, expect, it } from "@jest/globals";

import {
  makeImportedCategory,
  makeImportedMovement,
  makeImportedTransfer,
  makeImportedWallet,
  makeModel,
} from "@/features/import/__tests__/import.fixtures";
import { validateImportModel } from "@/features/import/utils/import-validation";
import {
  validateCategories,
  validateWallets,
} from "@/features/import/utils/import-validation.entities";

const wallets = [
  makeImportedWallet({ name: "Efectivo", currency: "EUR" }),
  makeImportedWallet({ name: "Ahorros", currency: "EUR" }),
];
const categories = [makeImportedCategory({ name: "Comida" })];

describe("validateImportModel", () => {
  it("accepts an internally consistent model", () => {
    const model = makeModel({ wallets, categories });

    expect(validateImportModel(model).movements).toHaveLength(1);
  });

  it("rejects a model without records", () => {
    expect(() =>
      validateImportModel(
        makeModel({ movements: [], transfers: [], wallets, categories }),
      ),
    ).toThrow(expect.objectContaining({ code: "EMPTY_WORKBOOK" }));
  });

  it("rejects duplicate wallet, category and record ids", () => {
    expect(() =>
      validateImportModel(
        makeModel({
          wallets: [
            makeImportedWallet({ id: "w-1", name: "Uno" }),
            makeImportedWallet({ id: "w-1", name: "Dos" }),
          ],
          categories,
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "DUPLICATE_ID" }));

    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories: [
            makeImportedCategory({ id: "c-1", name: "Uno" }),
            makeImportedCategory({ id: "c-1", name: "Dos" }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "DUPLICATE_ID" }));

    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories,
          movements: [
            makeImportedMovement(wallets, categories, { id: "m-1" }),
            makeImportedMovement(wallets, categories, {
              key: "row:Gastos:4",
              id: "m-1",
            }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "DUPLICATE_ID" }));
  });

  it("rejects a movement with a missing wallet or category", () => {
    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories,
          movements: [
            makeImportedMovement(wallets, categories, {
              walletKey: "name:missing",
            }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "MISSING_WALLET" }));

    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories,
          movements: [
            makeImportedMovement(wallets, categories, {
              categoryKey: "name:missing",
            }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "MISSING_CATEGORY" }));
  });

  it("rejects a movement whose category type differs", () => {
    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories: [makeImportedCategory({ type: "income" })],
          movements: [
            makeImportedMovement(wallets, [
              makeImportedCategory({ type: "income" }),
            ]),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "CATEGORY_TYPE_MISMATCH" }));
  });

  it("rejects invalid money, currency and dates", () => {
    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories,
          movements: [
            makeImportedMovement(wallets, categories, { amountCents: 0 }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "INVALID_MONEY" }));

    expect(() =>
      validateImportModel(
        makeModel({
          wallets,
          categories,
          movements: [
            makeImportedMovement(wallets, categories, { date: "2026-02-30" }),
          ],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "INVALID_DATE" }));
  });

  it("rejects a transfer to the same wallet", () => {
    const transfer = makeImportedTransfer(wallets, {
      toWalletKey: wallets[0].key,
      toWalletName: wallets[0].name,
    });

    expect(() =>
      validateImportModel(
        makeModel({ wallets, categories, transfers: [transfer] }),
      ),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
  });

  it("warns on XLSX currency conflicts but rejects them in snapshots", () => {
    const movement = makeImportedMovement(wallets, categories, {
      currency: "USD",
    });

    const xlsx = validateImportModel(
      makeModel({ source: "my-finance", wallets, categories, movements: [movement] }),
    );
    expect(
      xlsx.warnings.some((warning) => warning.code === "WALLET_CURRENCY_CONFLICT"),
    ).toBe(true);

    expect(() =>
      validateImportModel(
        makeModel({
          source: "snapshot",
          wallets,
          categories,
          movements: [movement],
        }),
      ),
    ).toThrow(expect.objectContaining({ code: "CURRENCY_MISMATCH" }));
  });

  it("rejects malformed wallet and category metadata", () => {
    expect(() =>
      validateWallets([makeImportedWallet({ name: "  " })]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      validateWallets([makeImportedWallet({ type: "card" as never })]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      validateWallets([
        makeImportedWallet({ includeInTotal: "yes" as never }),
      ]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      validateWallets([makeImportedWallet({ archivedAt: 5 as never })]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      validateWallets([makeImportedWallet({ balanceCents: 1.5 })]),
    ).toThrow(expect.objectContaining({ code: "INVALID_MONEY" }));

    expect(() =>
      validateCategories([makeImportedCategory({ name: "" })]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
    expect(() =>
      validateCategories([
        makeImportedCategory({ type: "other" as never }),
      ]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));
  });
});
