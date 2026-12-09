import { describe, expect, it } from "@jest/globals";

import {
  buildGroup,
  createAccountDeletionHarness,
  seedAccountDeletionGroups,
  seedOwnedSharedGroup,
} from "./account-deletion.harness";

const CREDENTIALS = { method: "password", password: "secret" } as const;

function firebaseError(code: string): Error {
  return Object.assign(new Error(code), { code });
}

describe("AccountDeletionService.deleteAccount stage failures", () => {
  it("wraps a pending-requests failure", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("denied");
    harness.repository.failures.set("deleteFriendRequests", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "pending-requests",
      cause,
    });
  });

  it("wraps a sole-member group purge failure", async () => {
    const harness = createAccountDeletionHarness();
    const { own } = seedAccountDeletionGroups(harness);
    const cause = new Error("denied");
    harness.repository.failures.set("purgeSoleMemberGroup", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "purge-group",
      cause,
    });
    expect(harness.calls).toContain(
      `repository.purgeSoleMemberGroup:${own}:user-a`,
    );
  });

  it("wraps an activity anonymization failure before leaving", async () => {
    const harness = createAccountDeletionHarness();
    const { shared } = seedAccountDeletionGroups(harness);
    const cause = new Error("denied");
    harness.repository.failures.set("anonymizeGroupActivity", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "anonymize-activity",
      cause,
    });
    expect(harness.calls).not.toContain(
      `groups.leaveGroupForDeletion:user-a:${shared}`,
    );
  });

  it("wraps a group leave failure", async () => {
    const harness = createAccountDeletionHarness();
    seedAccountDeletionGroups(harness);
    const cause = new Error("settled race");
    harness.groups.leaveFailure = cause;

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "leave-group",
      cause,
    });
  });

  it("re-validates the successors in the purge before touching a group", async () => {
    const harness = createAccountDeletionHarness();
    const shared = buildGroup({ memberIds: ["user-a", "user-b"] });
    harness.groups.sequence = [[], [shared]];

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "SUCCESSOR_REQUIRED",
      step: "successors",
    });
    expect(harness.calls).not.toContain(
      `repository.unlinkRetainedSettlements:user-a`,
    );
    expect(harness.calls).not.toContain(
      `repository.purgeSoleMemberGroup:${shared.id}:user-a`,
    );
  });

  it("wraps a failed successor group read", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("denied");
    harness.groups.getGroups = async () => {
      throw cause;
    };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "successors",
      cause,
    });
  });

  it("wraps a failed ownership transfer", async () => {
    const harness = createAccountDeletionHarness();
    const shared = seedOwnedSharedGroup(harness);
    const cause = new Error("denied");
    harness.groups.transferFailure = cause;

    await expect(
      harness.service.deleteAccount(CREDENTIALS, {
        successors: { [shared]: "user-b" },
      }),
    ).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "transfer-group",
      cause,
    });
    expect(harness.calls).not.toContain(
      `groups.leaveGroupForDeletion:user-a:${shared}`,
    );
  });

  it("wraps a non-object transfer failure", async () => {
    const harness = createAccountDeletionHarness();
    const shared = seedOwnedSharedGroup(harness);
    harness.groups.transferFailure = "denied" as unknown as Error;

    await expect(
      harness.service.deleteAccount(CREDENTIALS, {
        successors: { [shared]: "user-b" },
      }),
    ).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "transfer-group",
    });
  });

  it("maps a stale ownership target to INVALID_SUCCESSOR", async () => {
    const harness = createAccountDeletionHarness();
    const shared = seedOwnedSharedGroup(harness);
    const stale = Object.assign(new Error("denied"), {
      code: "INVALID_OWNERSHIP_TARGET",
    });
    harness.groups.transferFailure = stale;

    await expect(
      harness.service.deleteAccount(CREDENTIALS, {
        successors: { [shared]: "user-b" },
      }),
    ).rejects.toMatchObject({ code: "INVALID_SUCCESSOR", step: "transfer-group" });
  });

  it("fails when the first local purge fails and keeps the auth user", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("sqlite");
    harness.localState.failures = [cause];

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "local-purge",
      cause,
    });
    expect(harness.calls).not.toContain("auth.deleteCurrentUser");
    expect(harness.calls).toContain("localState.restore");
  });

  it("restores local writes when the auth user survives a delete failure", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.failures.set(
      "deleteCurrentUser",
      firebaseError("auth/requires-recent-login"),
    );

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "REAUTH_REQUIRED",
    });
    expect(harness.calls).toContain("localState.purge:1");
    expect(harness.calls).toContain("localState.restore");
  });

  it("does not let a restore failure mask the deletion failure", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("network");
    harness.auth.failures.set("deleteCurrentUser", cause);
    harness.localState.restoreFailure = new Error("revocation store");

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "auth-delete",
      cause,
    });
  });

  it("swallows a failure of the second local purge", async () => {
    const harness = createAccountDeletionHarness();
    harness.localState.failures = [null, new Error("already gone")];

    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).resolves.toBeUndefined();
    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });

  it("maps requires-recent-login on deleteUser to REAUTH_REQUIRED", async () => {
    const harness = createAccountDeletionHarness();
    const cause = firebaseError("auth/requires-recent-login");
    harness.auth.failures.set("deleteCurrentUser", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "REAUTH_REQUIRED",
      step: "auth-delete",
      cause,
    });
  });

  it("wraps any other deleteUser failure as DELETE_FAILED", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("network");
    harness.auth.failures.set("deleteCurrentUser", cause);

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "auth-delete",
      cause,
    });
  });
});
