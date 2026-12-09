import { describe, expect, it } from "@jest/globals";

import { createAccountDeletionHarness } from "./account-deletion.harness";

describe("AccountDeletionService.getIdentity", () => {
  it("delegates to the auth port", () => {
    const { auth, service } = createAccountDeletionHarness();
    auth.identity = {
      uid: "user-a",
      email: null,
      providerIds: ["google.com"],
    };

    expect(service.getIdentity()).toEqual({
      uid: "user-a",
      email: null,
      providerIds: ["google.com"],
    });
  });

  it("returns null without a signed-in identity", () => {
    const { auth, service } = createAccountDeletionHarness();
    auth.identity = null;

    expect(service.getIdentity()).toBeNull();
  });
});

describe("AccountDeletionService.loadStatus", () => {
  it("rejects a blank uid without reading anything", async () => {
    const { calls, service } = createAccountDeletionHarness();

    await expect(service.loadStatus("   ")).rejects.toMatchObject({
      code: "SIGN_IN_REQUIRED",
    });
    await expect(
      service.loadStatus(undefined as unknown as string),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
    expect(calls).toEqual([]);
  });

  it("reports a settled account without reading any ledger", async () => {
    const { calls, service } = createAccountDeletionHarness();

    await expect(service.loadStatus(" user-a ")).resolves.toEqual({
      settled: true,
      blockers: [],
    });
    expect(calls).toEqual([]);
  });
});
