import { describe, expect, it } from "@jest/globals";

import { createAccountDeletionHarness } from "./account-deletion.harness";

const CREDENTIALS = { method: "password", password: "secret" } as const;

describe("AccountDeletionService.deleteAccount preconditions", () => {
  it("requires a signed-in identity", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.identity = null;

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "SIGN_IN_REQUIRED",
    });
    expect(harness.calls).toEqual(["auth.getIdentity"]);
  });

  it("rejects a blank identity uid", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.identity = { uid: "  ", email: null, providerIds: [] };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "SIGN_IN_REQUIRED",
    });
  });

  it("blocks deletion while offline", async () => {
    const harness = createAccountDeletionHarness();
    harness.connectivity.online = false;

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "OFFLINE",
    });
    expect(harness.calls).toEqual(["auth.getIdentity", "connectivity.isOnline"]);
  });

  it("treats an unreadable connectivity probe as offline", async () => {
    const harness = createAccountDeletionHarness();
    harness.connectivity.failure = new Error("netinfo");

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "OFFLINE",
    });
  });

  it("blocks pending offline changes", async () => {
    const harness = createAccountDeletionHarness();
    harness.localState.pending = { pendingCount: 2, conflictCount: 0 };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "PENDING_CHANGES",
    });
    expect(harness.calls).not.toContain("auth.reauthenticateWithPassword");
  });

  it("blocks open sync conflicts", async () => {
    const harness = createAccountDeletionHarness();
    harness.localState.pending = { pendingCount: 0, conflictCount: 1 };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "PENDING_CHANGES",
    });
  });

  it("wraps a failed pending-state read as DELETE_FAILED", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("local db");
    harness.localState.readPending = async () => {
      throw cause;
    };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "pending-state",
      cause,
    });
  });

  it("re-reads the owned groups for the successors after reauthentication", async () => {
    const harness = createAccountDeletionHarness();

    await harness.service.deleteAccount(CREDENTIALS);

    const reauth = harness.calls.indexOf("auth.reauthenticateWithPassword");
    const groups = harness.calls.findIndex((call) =>
      call.startsWith("groups.getGroups:"),
    );
    expect(reauth).toBeGreaterThanOrEqual(0);
    expect(groups).toBeGreaterThan(reauth);
  });
});
