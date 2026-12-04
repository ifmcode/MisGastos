import { describe, expect, it } from "@jest/globals";

import type { CategoryReference } from "@/features/import/utils/xlsx-import.categories";
import {
  buildCategoryCollection,
} from "@/features/import/utils/xlsx-import.categories";
import { resolveMovement, resolveTransfer } from "@/features/import/utils/xlsx-import.resolve";
import type { WalletReference } from "@/features/import/utils/xlsx-import.wallets";
import { buildWalletCollection } from "@/features/import/utils/xlsx-import.wallets";

const walletRefs: WalletReference[] = [
  { name: "Efectivo", currency: "EUR", row: 3 },
  { name: "Ahorros", currency: "EUR", row: 4 },
];
const categoryRefs: CategoryReference[] = [
  { name: "Comida", type: "expense", row: 3 },
];

describe("xlsx resolvers", () => {
  it("resolves movement references and rejects missing ones", () => {
    const wallets = buildWalletCollection([], walletRefs);
    const categories = buildCategoryCollection([], categoryRefs);
    const raw = {
      key: "id:m-1",
      id: "m-1",
      type: "expense" as const,
      amountCents: 100,
      currency: "EUR" as const,
      date: "2026-11-10",
      walletName: "Efectivo",
      categoryName: "Comida",
      concept: "Compra",
      row: 3,
    };

    expect(resolveMovement(raw, wallets, categories)).toMatchObject({
      walletKey: "name:Efectivo",
      categoryKey: "name:expense:Comida",
    });

    expect(() =>
      resolveMovement({ ...raw, walletName: "Missing" }, wallets, categories),
    ).toThrow(expect.objectContaining({ code: "MISSING_WALLET" }));
    expect(() =>
      resolveMovement({ ...raw, categoryName: "Missing" }, wallets, categories),
    ).toThrow(expect.objectContaining({ code: "MISSING_CATEGORY" }));
  });

  it("resolves transfer references and rejects missing sides", () => {
    const wallets = buildWalletCollection([], walletRefs);
    const raw = {
      key: "id:tr-1",
      id: "tr-1",
      amountCents: 100,
      currency: "EUR" as const,
      date: "2026-11-10",
      fromWalletName: "Efectivo",
      toWalletName: "Ahorros",
      row: 3,
    };

    expect(resolveTransfer(raw, wallets)).toMatchObject({
      fromWalletKey: "name:Efectivo",
      toWalletKey: "name:Ahorros",
    });
    expect(() =>
      resolveTransfer({ ...raw, fromWalletName: "Missing" }, wallets),
    ).toThrow(expect.objectContaining({ code: "MISSING_WALLET" }));
    expect(() =>
      resolveTransfer({ ...raw, toWalletName: "Missing" }, wallets),
    ).toThrow(expect.objectContaining({ code: "MISSING_WALLET" }));
  });
});
