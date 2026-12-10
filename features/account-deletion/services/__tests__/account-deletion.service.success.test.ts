import { describe, expect, it } from "@jest/globals";

import {
  createAccountDeletionHarness,
  seedAccountDeletionGroups,
} from "./account-deletion.harness";

const CREDENTIALS = { method: "password", password: "secret" } as const;

describe("AccountDeletionService.deleteAccount success order", () => {
  it("runs every step in the documented order", async () => {
    const harness = createAccountDeletionHarness();
    const { own, shared } = seedAccountDeletionGroups(harness);

    await harness.service.deleteAccount(CREDENTIALS);

    expect(harness.calls).toEqual([
      "auth.getIdentity",
      "connectivity.isOnline",
      "localState.readPending",
      "auth.reauthenticateWithPassword",
      "groups.getGroups:user-a",
      "pushTokens.purge",
      "repository.deleteFriendRequests",
      "repository.deleteReceivedGroupInvitations",
      "repository.deleteGroupJoinRequests",
      "groups.getGroups:user-a",
      "repository.unlinkRetainedSettlements:user-a",
      `repository.purgeSoleMemberGroup:${own}:user-a`,
      `groups.leaveGroupForDeletion:user-a:${shared}`,
      "repository.deleteTransactions",
      "repository.deleteTransfers",
      "repository.deleteWallets",
      "repository.deleteCategories",
      "repository.deleteUserDocuments",
      "repository.deletePublicProfile",
      "repository.deleteEmailIndex:user-a:a@example.com",
      "repository.deleteNotifications",
      "repository.deleteAppliedMutations",
      "localState.purge:1",
      "auth.deleteCurrentUser",
      "localState.purge:2",
    ]);
  });

  it("skips the email index when the identity has no email", async () => {
    const harness = createAccountDeletionHarness();
    if (harness.auth.identity) {
      harness.auth.identity = { ...harness.auth.identity, email: null };
    }

    await harness.service.deleteAccount(CREDENTIALS);

    expect(
      harness.calls.some((call) => call.startsWith("repository.deleteEmailIndex")),
    ).toBe(false);
    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });

  it("purges local data before deleting the auth user and again afterwards", async () => {
    const harness = createAccountDeletionHarness();

    await harness.service.deleteAccount(CREDENTIALS);

    const first = harness.calls.indexOf("localState.purge:1");
    const authDelete = harness.calls.indexOf("auth.deleteCurrentUser");
    const second = harness.calls.indexOf("localState.purge:2");
    expect(first).toBeGreaterThan(-1);
    expect(first).toBeLessThan(authDelete);
    expect(authDelete).toBeLessThan(second);
  });

  it("continues when the push token purge fails", async () => {
    const harness = createAccountDeletionHarness();
    harness.pushTokens.failure = new Error("expo");

    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).resolves.toBeUndefined();
    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });

  it("wraps a mid-purge failure and stays safe to retry", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("offline");
    harness.repository.failures.set("deleteTransactions", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "personal-data",
      cause,
    });
    expect(harness.calls).not.toContain("localState.purge:1");
    expect(harness.calls).not.toContain("auth.deleteCurrentUser");

    harness.repository.failures.clear();
    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).resolves.toBeUndefined();
    expect(harness.calls).toContain("localState.purge:1");
    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });
});
