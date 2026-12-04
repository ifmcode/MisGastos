import { describe, expect, it } from "@jest/globals";

import {
  makeCategory,
  makeTransaction,
  makeTransfer,
  makeWallet,
} from "@/features/import/__tests__/import.fixtures";
import {
  existingMovementFingerprint,
  existingTransferFingerprint,
  movementFingerprintOf,
  transferFingerprintOf,
} from "@/features/import/utils/import-fingerprint";
import type {
  ImportedMovement,
  ImportedTransfer,
} from "@/features/import/types/import.types";

const movement: ImportedMovement = {
  key: "k",
  type: "expense",
  amountCents: 1250,
  currency: "EUR",
  date: "2026-11-10",
  walletKey: "name:Efectivo",
  walletName: "Efectivo",
  categoryKey: "name:expense:Comida",
  categoryName: "Comida",
  concept: "Compra",
};

const transfer: ImportedTransfer = {
  key: "k",
  amountCents: 1000,
  currency: "EUR",
  date: "2026-11-10",
  fromWalletKey: "name:Origen",
  fromWalletName: "Origen",
  toWalletKey: "name:Destino",
  toWalletName: "Destino",
};

describe("import fingerprints", () => {
  it("builds deterministic movement and transfer fingerprints", () => {
    expect(movementFingerprintOf(movement)).toBe(
      movementFingerprintOf({ ...movement }),
    );
    expect(transferFingerprintOf(transfer)).toBe(
      transferFingerprintOf({ ...transfer }),
    );
    expect(transferFingerprintOf({ ...transfer, notes: "Ahorro" })).not.toBe(
      transferFingerprintOf(transfer),
    );
    expect(transferFingerprintOf({ ...transfer, notes: "Ahorro" })).toContain(
      "Ahorro",
    );
  });

  it("resolves wallet and category names by id and legacy id", () => {
    const wallets = [makeWallet({ id: "w-1", name: "Efectivo" })];
    const categories = [
      makeCategory({ id: "c-9", legacyId: "food", name: "Comida" }),
    ];
    const transaction = makeTransaction({ categoryId: "food" });

    expect(
      existingMovementFingerprint(transaction, wallets, categories),
    ).toContain("Comida");
    expect(
      existingMovementFingerprint(transaction, wallets, categories),
    ).toContain("Efectivo");
  });

  it("falls back to stored names when a wallet or category is gone", () => {
    const transaction = makeTransaction({
      walletId: "missing",
      walletName: "Antigua",
      categoryId: "missing-c",
    });

    const fingerprint = existingMovementFingerprint(transaction, [], []);

    expect(fingerprint).toContain("Antigua");
    expect(fingerprint).toContain("missing-c");
  });

  it("fingerprints transfers with wallet names and stored fallbacks", () => {
    const wallets = [
      makeWallet({ id: "w-1", name: "Origen" }),
      makeWallet({ id: "w-2", name: "Destino" }),
    ];
    const resolved = existingTransferFingerprint(
      makeTransfer({ notes: "Ahorro" }),
      wallets,
    );
    const fallback = existingTransferFingerprint(
      makeTransfer({
        fromWalletId: "gone-1",
        toWalletId: "gone-2",
        fromWalletName: "Origen antiguo",
        toWalletName: "Destino antiguo",
        notes: undefined,
      }),
      [],
    );

    expect(resolved).toContain("Origen");
    expect(resolved).toContain("Ahorro");
    expect(fallback).toContain("Origen antiguo");
    expect(fallback).toContain("Destino antiguo");
  });
});
