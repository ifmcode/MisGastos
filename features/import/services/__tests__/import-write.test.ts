import { describe, expect, it } from "@jest/globals";

import { createFakeDependencies } from "@/features/import/__tests__/import.fakes";
import {
  makeCategory,
  makeExisting,
  makeImportedCategory,
  makeImportedMovement,
  makeImportedTransfer,
  makeImportedWallet,
  makeModel,
  makeWallet,
} from "@/features/import/__tests__/import.fixtures";
import {
  buildImportPlan,
  buildImportPreflight,
} from "@/features/import/utils/import-preflight";
import { writeImportPlan } from "@/features/import/services/import-write";

const source = makeImportedWallet({
  id: "w-src",
  name: "Origen",
  archivedAt: "2026-11-20T00:00:00Z",
});
const target = makeImportedWallet({ name: "Destino" });
const category = makeImportedCategory({ id: "c-1", name: "Comida" });

function planFor(model = makeModel()) {
  return buildImportPreflight(model, makeExisting());
}

describe("writeImportPlan", () => {
  it("writes wallets, categories, movements and transfers with the owner and imported ids", async () => {
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      movements: [
        makeImportedMovement([source], [category], {
          key: "row:Ingresos:3",
          id: "m-1",
          type: "income",
          amountCents: 1500,
          date: "2026-11-02",
        }),
      ],
      transfers: [
        makeImportedTransfer([source, target], {
          id: "tr-1",
          amountCents: 1000,
          date: "2026-11-01",
          fromWalletKey: source.key,
          fromWalletName: source.name,
          toWalletKey: target.key,
          toWalletName: target.name,
        }),
      ],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.written).toEqual({
      wallets: 2,
      categories: 1,
      movements: 1,
      transfers: 1,
      settingsApplied: false,
    });
    expect(result.failed).toEqual({
      wallets: 0,
      categories: 0,
      movements: 0,
      transfers: 0,
    });

    const walletCalls = fake.wallets.createWallet.mock.calls;
    expect(walletCalls[0][0]).toBe("owner-1");
    expect(walletCalls[0][1]).toMatchObject({
      id: "w-src",
      name: "Origen",
      initialBalance: 10,
    });
    expect(fake.wallets.setWalletArchived).toHaveBeenCalledWith(
      "owner-1",
      "w-src",
      "2026-11-20T00:00:00Z",
    );

    expect(fake.categories.createCategory.mock.calls[0][1]).toMatchObject({
      id: "c-1",
      name: "Comida",
      type: "expense",
    });

    const transactionCall = fake.transactions.createTransaction.mock.calls[0];
    expect(transactionCall[0]).toBe("owner-1");
    expect(transactionCall[1]).toMatchObject({
      id: "m-1",
      restoreDeleted: true,
      amount: 15,
      walletId: "w-src",
      categoryId: "c-1",
    });

    const transferCall = fake.transfers.createTransfer.mock.calls[0];
    expect(transferCall[0]).toBe("owner-1");
    expect(transferCall[1]).toMatchObject({
      id: "tr-1",
      restoreDeleted: true,
      amount: 10,
      fromWalletId: "w-src",
      toWalletId: "new-w-2",
    });
  });

  it("reuses existing wallets and categories without writing them", async () => {
    const model = makeModel({ wallets: [target], categories: [category] });
    const existing = makeExisting({
      wallets: [makeWallet({ id: "existing-w", name: "Destino" })],
      categories: [makeCategory({ id: "existing-c", name: "Comida" })],
    });
    const plan = buildImportPreflight(model, existing);
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(fake.wallets.createWallet).not.toHaveBeenCalled();
    expect(fake.categories.createCategory).not.toHaveBeenCalled();
    expect(fake.transactions.createTransaction.mock.calls[0][1]).toMatchObject({
      walletId: "existing-w",
      categoryId: "existing-c",
    });
    expect(result.written.wallets).toBe(0);
    expect(result.written.movements).toBe(1);
  });

  it("reports a failed wallet and skips its dependent records", async () => {
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      movements: [
        makeImportedMovement([source, target], [category], {
          key: "row:Gastos:3",
          walletKey: source.key,
          walletName: source.name,
          concept: "Primero",
        }),
        makeImportedMovement([source, target], [category], {
          key: "row:Gastos:4",
          walletKey: target.key,
          walletName: target.name,
          concept: "Segundo",
        }),
      ],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies({ failWalletNames: ["Origen"] });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.written.wallets).toBe(1);
    expect(result.failed.wallets).toBe(1);
    expect(result.written.movements).toBe(1);
    expect(result.failed.movements).toBe(1);
    expect(fake.transactions.createTransaction).toHaveBeenCalledTimes(1);
    expect(result.errors[0]).toMatchObject({
      kind: "wallet",
      code: "WALLET_WRITE_FAILED",
    });
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "movement",
          code: "WALLET_NOT_FOUND",
        }),
      ]),
    );
  });

  it("reports a failed category and skips its dependent movements", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
      movements: [
        makeImportedMovement([target], [category], { concept: "Primero" }),
      ],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies({ failCategoryNames: ["Comida"] });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.failed.categories).toBe(1);
    expect(result.written.movements).toBe(0);
    expect(result.failed.movements).toBe(1);
    expect(fake.transactions.createTransaction).not.toHaveBeenCalled();
  });

  it("chunks record writes and reports a partial record failure", async () => {
    const movements = Array.from({ length: 21 }, (_, index) =>
      makeImportedMovement([target], [category], {
        key: `row:Gastos:${index + 3}`,
        amountCents: 100 + index,
        concept: `Movimiento ${index}`,
      }),
    );
    const model = makeModel({
      wallets: [target],
      categories: [category],
      movements,
    });
    const plan = planFor(model);
    const fake = createFakeDependencies({
      failMovementConcepts: ["Movimiento 5"],
    });

    const result = await writeImportPlan("owner-1", plan, fake.deps);
    const movementChunks = result.chunks.filter(
      (chunk) => chunk.kind === "movement",
    );

    expect(movementChunks).toEqual([
      { kind: "movement", index: 0, attempted: 20, written: 19, failed: 1 },
      { kind: "movement", index: 1, attempted: 1, written: 1, failed: 0 },
    ]);
    expect(result.written.movements).toBe(20);
    expect(result.failed.movements).toBe(1);
    expect(result.errors[0]).toMatchObject({
      kind: "movement",
      code: "TRANSACTION_WRITE_FAILED",
    });
  });

  it("reports an archive failure without losing the written wallet", async () => {
    const model = makeModel({ wallets: [source], categories: [category] });
    const plan = planFor(model);
    const fake = createFakeDependencies({ failArchive: true });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.written.wallets).toBe(1);
    expect(result.failed.wallets).toBe(0);
    expect(result.errors[0]).toMatchObject({ kind: "wallet", code: "ARCHIVE_FAILED" });
  });

  it("applies settings only on an opt-in plan and keeps money exact", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
      movements: [
        makeImportedMovement([target], [category], { amountCents: 1250 }),
      ],
      settings: {
        formatVersion: 1,
        preferredCurrency: "USD",
        language: "en",
        theme: "dark",
        includeInTotalDefault: false,
      },
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      applySettings: true,
    });
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(fake.profile.saveProfile).toHaveBeenCalledWith(
      expect.objectContaining({ preferredCurrency: "USD", displayName: "Ana" }),
    );
    expect(fake.saveLanguage).toHaveBeenCalledWith("en");
    expect(fake.saveTheme).toHaveBeenCalledWith("dark");
    expect(result.written.settingsApplied).toBe(true);
    expect(fake.transactions.createTransaction.mock.calls[0][1].amount).toBe(12.5);
  });

  it("leaves settings untouched when the plan does not apply them", async () => {
    const model = makeModel({ wallets: [target], categories: [category] });
    const plan = planFor(model);
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(fake.profile.saveProfile).not.toHaveBeenCalled();
    expect(result.written.settingsApplied).toBe(false);
  });

  it("reports a settings failure and never claims they were applied", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
      settings: { formatVersion: 1, preferredCurrency: "USD" },
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      applySettings: true,
    });
    const fake = createFakeDependencies({ failProfile: true });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.written.settingsApplied).toBe(false);
    expect(result.errors[0]).toMatchObject({
      kind: "settings",
      code: "PROFILE_READ_FAILED",
    });
  });
});

describe("writeImportPlan - failure branches", () => {
  it("reports a reuse decision without an existing id", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies();
    const brokenPlan = {
      ...plan,
      walletDecisions: plan.walletDecisions.map((decision) => ({
        ...decision,
        resolution: "reuse" as const,
      })),
      categoryDecisions: plan.categoryDecisions.map((decision) => ({
        ...decision,
        resolution: "reuse" as const,
      })),
    };

    const result = await writeImportPlan("owner-1", brokenPlan, fake.deps);

    expect(result.failed.wallets).toBe(1);
    expect(result.failed.categories).toBe(1);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "wallet", code: "WALLET_NOT_FOUND" }),
        expect.objectContaining({ kind: "category", code: "CATEGORY_NOT_FOUND" }),
      ]),
    );
  });

  it("skips a transfer when one of its wallets failed", async () => {
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      transfers: [makeImportedTransfer([source, target], { notes: "Ahorro" })],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies({ failWalletNames: ["Origen"] });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(fake.transfers.createTransfer).not.toHaveBeenCalled();
    expect(result.failed.transfers).toBe(1);
    expect(result.chunks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "transfer",
          attempted: 1,
          written: 0,
          failed: 1,
        }),
      ]),
    );
  });

  it("writes movements and transfers in the same chunk group", async () => {
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      movements: [
        makeImportedMovement([source], [category], {
          key: "row:Ingresos:3",
          type: "income",
          amountCents: 2000,
          date: "2026-11-10",
        }),
      ],
      transfers: [
        makeImportedTransfer([source, target], {
          amountCents: 500,
          date: "2026-11-10",
        }),
      ],
    });
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", planFor(model), fake.deps);

    expect(result.chunks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "movement", attempted: 1 }),
        expect.objectContaining({ kind: "transfer", attempted: 1 }),
      ]),
    );
  });

  it("omits the imported id on a rename clash", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
      movements: [
        makeImportedMovement([target], [category], {
          id: "t-1",
          concept: "Nueva",
        }),
      ],
    });
    const existing = makeExisting({
      categories: [],
      transactions: [
        {
          id: "t-1",
          type: "expense",
          amount: 12.5,
          currency: "EUR",
          walletId: "w-1",
          categoryId: "c-1",
          concept: "Vieja",
          date: "2026-11-10",
          ownerId: "owner-1",
          revision: 0,
          deletedAt: null,
          createdAt: "2026-11-01T00:00:00.000Z",
          updatedAt: "2026-11-01T00:00:00.000Z",
        },
      ],
    });
    const plan = buildImportPreflight(model, existing);
    const fake = createFakeDependencies();

    await writeImportPlan("owner-1", plan, fake.deps);

    expect(plan.recordDecisions[0].resolution).toBe("rename");
    expect(fake.transactions.createTransaction.mock.calls[0][1].id).toBeUndefined();
  });

  it("applies only the settings the available dependencies support", async () => {
    const model = makeModel({
      wallets: [target],
      categories: [category],
      settings: { formatVersion: 1, language: "en" },
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      applySettings: true,
    });
    const fake = createFakeDependencies();
    const deps = { ...fake.deps, profile: undefined };

    const result = await writeImportPlan("owner-1", plan, deps);

    expect(fake.saveLanguage).toHaveBeenCalledWith("en");
    expect(result.written.settingsApplied).toBe(true);
  });

  it("does nothing when an opt-in plan has no settings", async () => {
    const model = makeModel({ wallets: [target], categories: [category] });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      applySettings: true,
    });
    const fake = createFakeDependencies();

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.written.settingsApplied).toBe(false);
    expect(fake.saveLanguage).not.toHaveBeenCalled();
  });

  it("reports language, theme and missing-profile settings failures", async () => {
    const settings = {
      formatVersion: 1,
      preferredCurrency: "USD" as const,
      language: "en" as const,
      theme: "dark" as const,
    };
    const model = makeModel({
      wallets: [target],
      categories: [category],
      settings,
    });
    const preflight = buildImportPreflight(model, makeExisting());
    const plan = buildImportPlan(model, makeExisting(), {
      ...preflight.choices,
      applySettings: true,
    });

    const failing = createFakeDependencies({
      failLanguage: true,
      failTheme: true,
    });
    const failed = await writeImportPlan("owner-1", plan, failing.deps);
    expect(failed.written.settingsApplied).toBe(false);
    expect(failed.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "settings", key: "language" }),
        expect.objectContaining({ kind: "settings", key: "theme" }),
      ]),
    );

    const missing = createFakeDependencies({ missingProfile: true });
    const missingResult = await writeImportPlan("owner-1", plan, missing.deps);
    expect(missingResult.written.settingsApplied).toBe(false);
    expect(missing.profile.saveProfile).not.toHaveBeenCalled();
  });
});

describe("writeImportPlan - transfer failure", () => {
  it("reports a failed transfer with its code and owner", async () => {
    const model = makeModel({
      wallets: [source, target],
      categories: [category],
      transfers: [
        makeImportedTransfer([source, target], { notes: "Falla" }),
      ],
    });
    const plan = planFor(model);
    const fake = createFakeDependencies({ failTransferNotes: ["Falla"] });

    const result = await writeImportPlan("owner-1", plan, fake.deps);

    expect(result.failed.transfers).toBe(1);
    expect(result.errors[0]).toMatchObject({
      kind: "transfer",
      code: "TRANSFER_WRITE_FAILED",
    });
    expect(fake.transfers.createTransfer.mock.calls[0][0]).toBe("owner-1");
  });
});
