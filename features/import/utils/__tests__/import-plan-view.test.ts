import { describe, expect, it } from "@jest/globals";

import {
  makeExisting,
  makeModel,
  makeWallet,
} from "../../__tests__/import.fixtures";
import { buildImportPreflight } from "../import-preflight";
import { findWalletCurrency, selectImportPlan } from "../import-plan-view";

describe("selectImportPlan", () => {
  it("groups new entities and returns zero counts for an empty plan", () => {
    const plan = buildImportPreflight(makeModel(), makeExisting());
    const selection = selectImportPlan(plan);

    expect(selection.newWallets).toHaveLength(1);
    expect(selection.walletConflicts).toHaveLength(0);
    expect(selection.newCategories).toHaveLength(1);
    expect(selection.categoryConflicts).toHaveLength(0);
    expect(selection.recordConflicts).toHaveLength(0);
    expect(selection.skippedCount).toBe(0);
    expect(selection.reusedCount).toBe(0);
    expect(selectImportPlan(null).newWallets).toHaveLength(0);
  });

  it("moves a same-name wallet into the conflict group", () => {
    const plan = buildImportPreflight(
      makeModel(),
      makeExisting({ wallets: [makeWallet()] }),
    );
    const selection = selectImportPlan(plan);

    expect(selection.newWallets).toHaveLength(0);
    expect(selection.walletConflicts).toHaveLength(1);
    expect(selection.walletConflicts[0].status).toBe("same-name");
  });
});

describe("findWalletCurrency", () => {
  it("resolves the currency by source name and falls back to null", () => {
    const plan = buildImportPreflight(makeModel(), makeExisting());

    expect(findWalletCurrency(plan, "Efectivo")).toBe("EUR");
    expect(findWalletCurrency(plan, "Missing")).toBeNull();
    expect(findWalletCurrency(null, "Efectivo")).toBeNull();
  });
});
