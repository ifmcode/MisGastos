import { describe, expect, it } from "@jest/globals";

import { createFakeDependencies } from "@/features/import/__tests__/import.fakes";
import {
  makeExisting,
  makeImportedCategory,
  makeImportedWallet,
  makeModel,
  readFixtureBase64,
} from "@/features/import/__tests__/import.fixtures";
import { ImportService } from "@/features/import/services/import.service";

describe("ImportService", () => {
  it("parses both XLSX sources through the pure module", () => {
    const service = new ImportService(createFakeDependencies().deps);
    const model = service.parseXlsx(readFixtureBase64("my-finance-period-sample.xlsx"));

    expect(model.source).toBe("my-finance");
    expect(model.movements).toHaveLength(6);
  });

  it("parses the internal snapshot source", () => {
    const service = new ImportService(createFakeDependencies().deps);
    const model = service.parseSnapshot(
      JSON.stringify({
        formatVersion: 1,
        wallets: [
          {
            id: "w-1",
            name: "Efectivo",
            type: "cash",
            currency: "EUR",
            includeInTotal: true,
          },
        ],
        categories: [{ id: "c-1", name: "Comida", type: "expense" }],
        movements: [
          {
            id: "m-1",
            type: "expense",
            amountCents: 100,
            currency: "EUR",
            date: "2026-11-10",
            walletId: "w-1",
            categoryId: "c-1",
            concept: "Compra",
          },
        ],
        transfers: [],
      }),
    );

    expect(model.source).toBe("snapshot");
    expect(model.movements).toHaveLength(1);
  });

  it("loads the owner's existing data through every repository", async () => {
    const fake = createFakeDependencies();
    const service = new ImportService(fake.deps);

    const existing = await service.loadExisting(" owner-1 ");

    expect(existing).toEqual({
      wallets: [],
      categories: [],
      transactions: [],
      transfers: [],
    });
    expect(fake.wallets.getWallets).toHaveBeenCalledWith("owner-1");
    expect(fake.categories.getCategories).toHaveBeenCalledWith("owner-1");
    expect(fake.transactions.getTransactions).toHaveBeenCalledWith("owner-1");
    expect(fake.transfers.getTransfers).toHaveBeenCalledWith("owner-1");
  });

  it("builds a preflight and a confirmed plan", () => {
    const service = new ImportService(createFakeDependencies().deps);
    const model = makeModel({
      wallets: [makeImportedWallet()],
      categories: [makeImportedCategory()],
    });
    const existing = makeExisting();

    const preflight = service.preflight(model, existing);
    const plan = service.plan(model, existing, {
      ...preflight.choices,
      wallets: {},
    });

    expect(preflight.counts.movementsCreated).toBe(1);
    expect(plan.model).toBe(model);
    expect(plan.settings).toBeNull();
  });

  it("writes a plan through the injected repositories", async () => {
    const fake = createFakeDependencies();
    const service = new ImportService(fake.deps);
    const model = makeModel();
    const plan = service.preflight(model, makeExisting());

    const result = await service.write("owner-1", plan);

    expect(result.written.movements).toBe(1);
    expect(fake.transactions.createTransaction).toHaveBeenCalledWith(
      "owner-1",
      expect.objectContaining({ concept: "Compra" }),
    );
  });

  it("rejects an empty owner id", async () => {
    const service = new ImportService(createFakeDependencies().deps);

    await expect(service.loadExisting("  ")).rejects.toMatchObject({
      code: "OWNER_REQUIRED",
    });
    expect(() => service.write(" ", makeModel() as never)).toThrow(
      expect.objectContaining({ code: "OWNER_REQUIRED" }),
    );
  });
});
