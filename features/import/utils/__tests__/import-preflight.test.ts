import { describe, expect, it } from "@jest/globals";

import {
  makeCategory,
  makeExisting,
  makeImportedCategory,
  makeImportedMovement,
  makeImportedTransfer,
  makeImportedWallet,
  makeModel,
  makeTransaction,
  makeTransfer,
  makeWallet,
} from "@/features/import/__tests__/import.fixtures";
import {
  buildImportPlan,
  buildImportPreflight,
} from "@/features/import/utils/import-preflight";

const wallet = makeImportedWallet({ name: "Efectivo", currency: "EUR" });
const category = makeImportedCategory({ name: "Comida", type: "expense" });

function movement(
  wallets = [wallet],
  categories = [category],
  overrides = {},
) {
  return makeImportedMovement(wallets, categories, overrides);
}

describe("buildImportPreflight - wallet and category decisions", () => {
  it("offers create for a new wallet and category", () => {
    const plan = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      makeExisting(),
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "new",
      resolution: "create",
      allowedResolutions: ["create", "skip"],
    });
    expect(plan.categoryDecisions[0]).toMatchObject({
      status: "new",
      resolution: "create",
    });
  });

  it("defaults a same-name wallet and category to reuse", () => {
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
    });
    const plan = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      existing,
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "same-name",
      existingId: "w-1",
      resolution: "reuse",
      allowedResolutions: ["reuse", "rename", "skip"],
    });
    expect(plan.categoryDecisions[0]).toMatchObject({
      status: "same-name",
      existingId: "c-1",
      resolution: "reuse",
    });
    expect(plan.counts.walletsReused).toBe(1);
    expect(plan.counts.categoriesReused).toBe(1);
  });

  it("defaults a same-name wallet with another currency to rename, never reuse", () => {
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo", currency: "USD" })],
    });
    const plan = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      existing,
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "same-name",
      resolution: "rename",
      allowedResolutions: ["rename", "skip"],
    });
  });

  it("forces a rename when stored names are duplicated", () => {
    const existing = makeExisting({
      wallets: [
        makeWallet({ id: "w-1", name: "Efectivo" }),
        makeWallet({ id: "w-2", name: "Efectivo" }),
      ],
      categories: [
        makeCategory({ id: "c-1", name: "Comida" }),
        makeCategory({ id: "c-2", name: "Comida" }),
      ],
    });
    const plan = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      existing,
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "same-name",
      resolution: "rename",
    });
    expect(plan.categoryDecisions[0]).toMatchObject({
      status: "same-name",
      resolution: "rename",
    });
  });

  it("reuses a same-id wallet/category with equivalent content silently", () => {
    const identified = makeImportedWallet({ id: "w-1", name: "Efectivo" });
    const identifiedCategory = makeImportedCategory({
      id: "c-1",
      name: "Comida",
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
    });
    const plan = buildImportPreflight(
      makeModel({ wallets: [identified], categories: [identifiedCategory] }),
      existing,
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "same-id",
      resolution: "reuse",
      allowedResolutions: ["reuse", "rename", "skip"],
    });
    expect(plan.categoryDecisions[0]).toMatchObject({
      status: "same-id",
      resolution: "reuse",
      allowedResolutions: ["reuse", "rename", "skip"],
    });
  });

  it("defaults a same-id wallet/category with different content to rename", () => {
    const identified = makeImportedWallet({ id: "w-1", name: "Efectivo" });
    const identifiedCategory = makeImportedCategory({
      id: "c-1",
      name: "Comida",
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Otro" })],
      categories: [makeCategory({ id: "c-1", name: "Otra" })],
    });
    const plan = buildImportPreflight(
      makeModel({ wallets: [identified], categories: [identifiedCategory] }),
      existing,
    );

    expect(plan.walletDecisions[0]).toMatchObject({
      status: "same-id",
      resolution: "rename",
      allowedResolutions: ["reuse", "rename", "skip"],
    });
    expect(plan.categoryDecisions[0].resolution).toBe("rename");
  });
});

describe("buildImportPreflight - record decisions", () => {
  it("marks an equivalent same-id movement as a duplicate", () => {
    const model = makeModel({
      wallets: [wallet],
      categories: [category],
      movements: [movement([wallet], [category], { id: "t-1" })],
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
      transactions: [
        makeTransaction({
          id: "t-1",
          amount: 12.5,
          currency: "EUR",
          walletId: "w-1",
          categoryId: "c-1",
          concept: "Compra",
          date: "2026-11-10",
        }),
      ],
    });
    const plan = buildImportPreflight(model, existing);

    expect(plan.recordDecisions[0]).toMatchObject({
      status: "duplicate",
      existingId: "t-1",
      resolution: "reuse",
    });
    expect(plan.counts.movementsReused).toBe(1);
  });

  it("marks a same-id movement with different content as a clash", () => {
    const model = makeModel({
      wallets: [wallet],
      categories: [category],
      movements: [
        movement([wallet], [category], { id: "t-1", concept: "Otra" }),
      ],
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
      transactions: [makeTransaction({ id: "t-1", concept: "Compra" })],
    });
    const plan = buildImportPreflight(model, existing);

    expect(plan.recordDecisions[0]).toMatchObject({
      status: "same-id",
      resolution: "rename",
      allowedResolutions: ["reuse", "rename", "skip"],
    });
  });

  it("matches an external row without id by its fingerprint", () => {
    const model = makeModel({ wallets: [wallet], categories: [category] });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
      transactions: [makeTransaction({ id: "existing-t" })],
    });
    const plan = buildImportPreflight(model, existing);

    expect(plan.recordDecisions[0]).toMatchObject({
      status: "duplicate",
      existingId: "existing-t",
      resolution: "reuse",
    });
  });

  it("collapses identical rows inside the file", () => {
    const first = movement([wallet], [category], { key: "row:Gastos:3" });
    const second = movement([wallet], [category], { key: "row:Gastos:4" });
    const plan = buildImportPreflight(
      makeModel({
        wallets: [wallet],
        categories: [category],
        movements: [first, second],
      }),
      makeExisting(),
    );

    expect(plan.recordDecisions[1]).toMatchObject({
      status: "duplicate",
      resolution: "reuse",
    });
    expect(plan.counts.movementsCreated).toBe(1);
    expect(plan.counts.movementsReused).toBe(1);
  });

  it("keeps the first id when existing rows share a fingerprint", () => {
    const model = makeModel({ wallets: [wallet], categories: [category] });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
      transactions: [
        makeTransaction({ id: "first" }),
        makeTransaction({ id: "second" }),
      ],
    });

    expect(buildImportPreflight(model, existing).recordDecisions[0].existingId).toBe(
      "first",
    );
  });

  it("matches transfers by id and by fingerprint", () => {
    const target = makeImportedWallet({ name: "Ahorros" });
    const transfer = makeImportedTransfer([wallet, target], {
      id: "tr-1",
      notes: "Ahorro",
    });
    const model = makeModel({
      wallets: [wallet, target],
      categories: [category],
      movements: [],
      transfers: [transfer],
    });
    const existing = makeExisting({
      wallets: [
        makeWallet({ id: "w-1", name: "Efectivo" }),
        makeWallet({ id: "w-2", name: "Ahorros" }),
      ],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
      transfers: [
        makeTransfer({
          id: "tr-1",
          fromWalletId: "w-1",
          toWalletId: "w-2",
          notes: "Ahorro",
        }),
      ],
    });
    const byId = buildImportPreflight(model, existing);
    const byFingerprint = buildImportPreflight(model, makeExisting({
      wallets: [
        makeWallet({ id: "w-1", name: "Efectivo" }),
        makeWallet({ id: "w-2", name: "Ahorros" }),
      ],
      transfers: [
        makeTransfer({
          id: "other-tr",
          fromWalletId: "w-1",
          toWalletId: "w-2",
          notes: "Ahorro",
        }),
      ],
    }));

    expect(byId.recordDecisions[0]).toMatchObject({
      status: "duplicate",
      existingId: "tr-1",
      resolution: "reuse",
    });
    expect(byFingerprint.recordDecisions[0]).toMatchObject({
      status: "duplicate",
      existingId: "other-tr",
    });
  });

  it("marks a same-id transfer with different content as a clash", () => {
    const target = makeImportedWallet({ name: "Ahorros" });
    const model = makeModel({
      wallets: [wallet, target],
      categories: [category],
      movements: [],
      transfers: [makeImportedTransfer([wallet, target], { id: "tr-1", notes: "Nuevo" })],
    });
    const existing = makeExisting({
      wallets: [
        makeWallet({ id: "w-1", name: "Efectivo" }),
        makeWallet({ id: "w-2", name: "Ahorros" }),
      ],
      transfers: [
        makeTransfer({
          id: "tr-1",
          fromWalletId: "w-1",
          toWalletId: "w-2",
          notes: "Viejo",
        }),
      ],
    });

    expect(buildImportPreflight(model, existing).recordDecisions[0]).toMatchObject({
      status: "same-id",
      resolution: "rename",
    });
  });

  it("blocks a movement whose currency does not match its wallet", () => {
    const model = makeModel({
      wallets: [wallet],
      categories: [category],
      movements: [movement([wallet], [category], { currency: "USD" })],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.recordDecisions[0]).toMatchObject({
      status: "blocked",
      resolution: "skip",
      allowedResolutions: ["skip"],
    });
    expect(plan.counts.movementsCreated).toBe(0);
    expect(plan.counts.movementsSkipped).toBe(1);
  });

  it("blocks a transfer whose currency does not match a wallet", () => {
    const target = makeImportedWallet({ name: "Ahorros" });
    const model = makeModel({
      wallets: [wallet, target],
      categories: [category],
      movements: [],
      transfers: [
        makeImportedTransfer([wallet, target], { currency: "USD" }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.recordDecisions[0]).toMatchObject({
      status: "blocked",
      resolution: "skip",
    });
    expect(plan.counts.transfersCreated).toBe(0);
    expect(plan.counts.transfersSkipped).toBe(1);
  });
});

describe("buildImportPreflight - counts, balances and opening balance", () => {
  it("skipping a wallet removes its dependent movements from created counts", () => {
    const savings = makeImportedWallet({ name: "Ahorros" });
    const savingsCategory = makeImportedCategory({ name: "Ocio" });
    const model = makeModel({
      wallets: [wallet, savings],
      categories: [category, savingsCategory],
      movements: [
        movement([wallet], [category], { key: "row:Gastos:3" }),
        movement([wallet, savings], [category, savingsCategory], {
          key: "row:Gastos:4",
          walletKey: savings.key,
          walletName: savings.name,
          categoryKey: savingsCategory.key,
          categoryName: savingsCategory.name,
          concept: "Cine",
        }),
      ],
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      wallets: {
        ...preflight.choices.wallets,
        [savings.key]: { resolution: "skip" },
      },
    });

    expect(plan.counts.walletsSkipped).toBe(1);
    expect(plan.counts.movementsCreated).toBe(1);
    expect(plan.counts.movementsSkipped).toBe(1);
  });

  it("skipping a category removes its dependent movements", () => {
    const preflight = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      makeExisting(),
    );
    const plan = buildImportPlan(
      makeModel({ wallets: [wallet], categories: [category] }),
      makeExisting(),
      {
        ...preflight.choices,
        categories: {
          ...preflight.choices.categories,
          [category.key]: { resolution: "skip" },
        },
      },
    );

    expect(plan.counts.categoriesSkipped).toBe(1);
    expect(plan.counts.movementsSkipped).toBe(1);
    expect(plan.counts.movementsCreated).toBe(0);
  });

  it("skipping a wallet removes its dependent transfer from created counts", () => {
    const target = makeImportedWallet({ name: "Ahorros" });
    const model = makeModel({
      wallets: [wallet, target],
      categories: [category],
      movements: [],
      transfers: [makeImportedTransfer([wallet, target])],
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      wallets: {
        ...preflight.choices.wallets,
        [target.key]: { resolution: "skip" },
      },
    });

    expect(plan.counts.transfersSkipped).toBe(1);
    expect(plan.counts.transfersCreated).toBe(0);
  });

  it("preserves the exported balance through the opening balance", () => {
    const withBalance = makeImportedWallet({
      name: "Efectivo",
      balanceCents: 10000,
    });
    const model = makeModel({
      wallets: [withBalance],
      categories: [category],
      movements: [
        movement([withBalance], [category], {
          amountCents: 5000,
          type: "income",
        }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.walletDecisions[0].openingBalanceCents).toBe(5000);
    expect(plan.balanceWarnings).toEqual([]);
  });

  it("keeps a negative exported balance instead of inventing an opening", () => {
    const withBalance = makeImportedWallet({
      name: "Efectivo",
      balanceCents: -5000,
    });
    const model = makeModel({
      wallets: [withBalance],
      categories: [category],
      movements: [
        movement([withBalance], [category], {
          amountCents: 5000,
          type: "expense",
        }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.walletDecisions[0].openingBalanceCents).toBe(0);
    expect(plan.balanceWarnings).toEqual([]);
  });

  it("does not invent an opening balance for an expense-only wallet", () => {
    const model = makeModel({
      wallets: [wallet],
      categories: [category],
      movements: [
        movement([wallet], [category], {
          amountCents: 5000,
          type: "expense",
        }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.walletDecisions[0].openingBalanceCents).toBe(0);
  });

  it("warns when a negative derived opening cannot match the file", () => {
    const withBalance = makeImportedWallet({
      name: "Efectivo",
      balanceCents: 10000,
    });
    const model = makeModel({
      wallets: [withBalance],
      categories: [category],
      movements: [
        movement([withBalance], [category], {
          amountCents: 50000,
          type: "income",
        }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());

    expect(plan.walletDecisions[0].openingBalanceCents).toBe(0);
    expect(plan.balanceWarnings).toEqual([
      {
        walletName: "Efectivo",
        expectedCents: 10000,
        recomputedCents: 50000,
        mode: "new",
      },
    ]);
  });

  it("warns when reusing a wallet whose stored balance differs from the file", () => {
    const withBalance = makeImportedWallet({
      name: "Efectivo",
      balanceCents: 10000,
    });
    const model = makeModel({
      wallets: [withBalance],
      categories: [category],
      movements: [
        movement([withBalance], [category], {
          amountCents: 5000,
          type: "income",
        }),
      ],
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo", balance: 0 })],
      categories: [],
    });
    const plan = buildImportPreflight(model, existing);

    expect(plan.walletDecisions[0].resolution).toBe("reuse");
    expect(plan.balanceWarnings).toEqual([
      {
        walletName: "Efectivo",
        expectedCents: 10000,
        recomputedCents: 5000,
        mode: "reused",
      },
    ]);
  });

  it("computes an opening balance that covers a chronological transfer", () => {
    const source = makeImportedWallet({ name: "Origen" });
    const target = makeImportedWallet({ name: "Destino" });
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      movements: [
        movement([source], [category], {
          key: "row:Ingresos:3",
          type: "income",
          amountCents: 15000,
          date: "2026-11-02",
        }),
      ],
      transfers: [
        makeImportedTransfer([source, target], {
          amountCents: 10000,
          date: "2026-11-01",
          fromWalletKey: source.key,
          fromWalletName: source.name,
          toWalletKey: target.key,
          toWalletName: target.name,
        }),
      ],
    });
    const plan = buildImportPreflight(model, makeExisting());
    const byName = new Map(
      plan.walletDecisions.map((decision) => [decision.name, decision]),
    );

    expect(byName.get("Origen")?.openingBalanceCents).toBe(10000);
    expect(byName.get("Destino")?.openingBalanceCents).toBe(0);
  });

  it("never re-bases an existing wallet", () => {
    const target = makeImportedWallet({ name: "Destino" });
    const model = makeModel({
      wallets: [wallet, target],
      categories: [category],
      transfers: [
        makeImportedTransfer([wallet, target], {
          amountCents: 10000,
          date: "2026-11-01",
        }),
      ],
    });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo", balance: 0 })],
      categories: [],
    });
    const plan = buildImportPreflight(model, existing);
    const reused = plan.walletDecisions.find(
      (decision) => decision.name === "Efectivo",
    );

    expect(reused?.resolution).toBe("reuse");
    expect(reused?.openingBalanceCents).toBeUndefined();
  });
});

describe("buildImportPlan", () => {
  it("applies rename and skip choices and keeps settings opt-in", () => {
    const existing = makeExisting({
      wallets: [makeWallet({ id: "w-1", name: "Efectivo" })],
      categories: [makeCategory({ id: "c-1", name: "Comida" })],
    });
    const model = makeModel({
      wallets: [wallet],
      categories: [category],
      settings: {
        formatVersion: 1,
        preferredCurrency: "USD",
        language: "en",
        theme: "dark",
      },
      warnings: [{ code: "INCOMING_TRANSFER_AMOUNT_MISMATCH", row: 4 }],
    });
    const preflight = buildImportPreflight(model, existing);
    const plan = buildImportPlan(model, existing, {
      applySettings: true,
      wallets: {
        ...preflight.choices.wallets,
        [wallet.key]: { resolution: "rename", name: "Efectivo importado" },
      },
      categories: {
        ...preflight.choices.categories,
        [category.key]: { resolution: "reuse" },
      },
      records: preflight.choices.records,
    });

    expect(plan.walletDecisions[0]).toMatchObject({
      resolution: "rename",
      name: "Efectivo importado",
    });
    expect(plan.counts.walletsCreated).toBe(1);
    expect(plan.choices.applySettings).toBe(true);
    expect(plan.settings).toMatchObject({ preferredCurrency: "USD" });
    expect(plan.warnings).toHaveLength(1);
  });

  it("ignores a resolution that is not allowed", () => {
    const preflight = buildImportPreflight(
      makeModel({ wallets: [wallet], categories: [category] }),
      makeExisting(),
    );
    const plan = buildImportPlan(
      makeModel({ wallets: [wallet], categories: [category] }),
      makeExisting(),
      {
        ...preflight.choices,
        wallets: {
          ...preflight.choices.wallets,
          [wallet.key]: { resolution: "reuse" },
        },
      },
    );

    expect(plan.walletDecisions[0].resolution).toBe("create");
  });
});
