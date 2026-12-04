import { describe, expect, it } from "@jest/globals";

import {
  makeImportedCategory,
  makeImportedWallet,
} from "@/features/import/__tests__/import.fixtures";
import {
  buildCategoryCollection,
  categoryLookup,
} from "@/features/import/utils/xlsx-import.categories";
import { buildWalletCollection } from "@/features/import/utils/xlsx-import.wallets";

describe("xlsx collections", () => {
  it("keeps explicit wallets and infers missing ones once", () => {
    const explicit = makeImportedWallet({ id: "w-1", name: "Efectivo" });
    const collection = buildWalletCollection(explicit ? [explicit] : [], [
      { name: "Efectivo", currency: "EUR", row: 3 },
      { name: "Efectivo", currency: "EUR", row: 4 },
      { name: "Ahorros", currency: "USD", row: 5 },
      { name: "Ahorros", currency: "EUR", row: 6 },
    ]);

    expect(collection.wallets).toHaveLength(2);
    expect(collection.keyByName.get("Efectivo")).toBe("id:w-1");
    expect(collection.keyByName.get("Ahorros")).toBe("name:Ahorros");
    expect(collection.warnings).toHaveLength(1);
    expect(collection.warnings[0].code).toBe("WALLET_CURRENCY_CONFLICT");
  });

  it("rejects empty and ambiguous wallet references", () => {
    expect(() =>
      buildWalletCollection([], [{ name: "", currency: "EUR", row: 3 }]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));

    expect(() =>
      buildWalletCollection(
        [
          makeImportedWallet({ id: "w-1", name: "Efectivo" }),
          makeImportedWallet({ id: "w-2", name: "Efectivo" }),
        ],
        [{ name: "Efectivo", currency: "EUR", row: 3 }],
      ),
    ).toThrow(expect.objectContaining({ code: "AMBIGUOUS_WALLET" }));
  });

  it("keeps explicit categories by type and infers missing ones", () => {
    const collection = buildCategoryCollection(
      [makeImportedCategory({ id: "c-1", name: "Comida", type: "expense" })],
      [
        { name: "Comida", type: "expense", row: 3 },
        { name: "Comida", type: "income", row: 4 },
      ],
    );

    expect(collection.categories).toHaveLength(2);
    expect(collection.keyByNameType.get(categoryLookup("expense", "Comida"))).toBe(
      "id:c-1",
    );
    expect(collection.keyByNameType.get(categoryLookup("income", "Comida"))).toBe(
      "name:income:Comida",
    );
  });

  it("rejects empty and ambiguous category references", () => {
    expect(() =>
      buildCategoryCollection([], [{ name: "", type: "expense", row: 3 }]),
    ).toThrow(expect.objectContaining({ code: "INVALID_ROW" }));

    expect(() =>
      buildCategoryCollection(
        [
          makeImportedCategory({ id: "c-1", name: "Comida" }),
          makeImportedCategory({ id: "c-2", name: "Comida" }),
        ],
        [{ name: "Comida", type: "expense", row: 3 }],
      ),
    ).toThrow(expect.objectContaining({ code: "AMBIGUOUS_CATEGORY" }));
  });
});
