import { describe, expect, it } from "@jest/globals";

import { createFakeDependencies } from "@/features/import/__tests__/import.fakes";
import { readFixtureBase64 } from "@/features/import/__tests__/import.fixtures";
import { ImportService } from "@/features/import/services/import.service";

function buildService() {
  const fake = createFakeDependencies();
  return { fake, service: new ImportService(fake.deps) };
}

describe("TICKET-053 import pipeline with the committed fixtures", () => {
  it("imports the app export except a currency-inconsistent movement, then is idempotent", async () => {
    const { fake, service } = buildService();
    const model = service.parseXlsx(
      readFixtureBase64("misgastos-export-sample.xlsx"),
    );
    const existing = await service.loadExisting("owner-1");
    const preflight = service.preflight(model, existing);

    expect(preflight.counts).toMatchObject({
      walletsCreated: 2,
      categoriesCreated: 6,
      movementsCreated: 5,
      movementsSkipped: 1,
      transfersCreated: 3,
    });
    expect(preflight.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "WALLET_CURRENCY_CONFLICT" }),
      ]),
    );

    const plan = service.plan(model, existing, {
      ...preflight.choices,
      applySettings: true,
    });
    const result = await service.write("owner-1", plan);

    expect(result.written).toMatchObject({
      wallets: 2,
      categories: 6,
      movements: 5,
      transfers: 3,
      settingsApplied: true,
    });
    expect(fake.saveLanguage).toHaveBeenCalledWith("es");
    expect(fake.saveTheme).toHaveBeenCalledWith("system");
    expect(fake.profile.saveProfile).toHaveBeenCalledWith(
      expect.objectContaining({ preferredCurrency: "EUR" }),
    );
    expect(result.failed).toEqual({
      wallets: 0,
      categories: 0,
      movements: 0,
      transfers: 0,
    });

    const afterFirst = await service.loadExisting("owner-1");
    const second = service.preflight(model, afterFirst);
    const secondPlan = service.plan(model, afterFirst, second.choices);
    const secondWrite = await service.write("owner-1", secondPlan);

    expect(secondWrite.written).toMatchObject({
      wallets: 0,
      categories: 0,
      movements: 0,
      transfers: 0,
    });
    expect(second.counts.movementsCreated).toBe(0);
    expect(second.counts.transfersCreated).toBe(0);
    expect(fake.transactions.createTransaction).toHaveBeenCalledTimes(5);
    expect(fake.transfers.createTransfer).toHaveBeenCalledTimes(3);
  });

  it("imports the My Finance export without inventing a currency conversion", async () => {
    const { fake, service } = buildService();
    const model = service.parseXlsx(
      readFixtureBase64("my-finance-period-sample.xlsx"),
    );
    const preflight = service.preflight(model, await service.loadExisting("owner-1"));

    // The synthetic fixture mixes currencies inside one inferred wallet, so the
    // inconsistent movement and transfers are skipped, never converted.
    expect(preflight.counts.walletsCreated).toBe(2);
    expect(preflight.counts.movementsCreated).toBe(5);
    expect(preflight.counts.movementsSkipped).toBe(1);
    expect(preflight.counts.transfersCreated).toBe(0);
    expect(preflight.counts.transfersSkipped).toBe(3);
    expect(preflight.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "INCOMING_TRANSFER_AMOUNT_MISMATCH" }),
      ]),
    );

    const result = await service.write("owner-1", preflight);

    expect(result.failed).toEqual({
      wallets: 0,
      categories: 0,
      movements: 0,
      transfers: 0,
    });
    expect(fake.transfers.createTransfer).not.toHaveBeenCalled();
  });
});
