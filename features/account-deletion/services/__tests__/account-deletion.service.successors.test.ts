import { describe, expect, it } from "@jest/globals";

import {
  buildGroup,
  createAccountDeletionHarness,
  seedAccountDeletionGroups,
  seedOwnedSharedGroup,
} from "./account-deletion.harness";

const CREDENTIALS = { method: "password", password: "secret" } as const;

describe("AccountDeletionService.deleteAccount without settled balances", () => {
  it("deletes with a pending 1:1 balance", async () => {
    // The 1:1 ledger is no longer read by the deletion flow.
    const harness = createAccountDeletionHarness();

    await harness.service.deleteAccount(CREDENTIALS);

    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });

  it("leaves a shared group without checking its balance", async () => {
    const harness = createAccountDeletionHarness();
    const group = buildGroup({
      id: "user-b__shared-balance",
      ownerId: "user-b",
      createdBy: "user-b",
      memberIds: ["user-b", "user-a"],
    });
    harness.groups.groups = [group];

    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).resolves.toBeUndefined();
    expect(harness.calls).toContain(
      `groups.leaveGroupForDeletion:user-a:${group.id}`,
    );
  });
});

describe("AccountDeletionService.deleteAccount owned groups", () => {
  it("transfers to the chosen successor and then leaves", async () => {
    const harness = createAccountDeletionHarness();
    const groupId = seedOwnedSharedGroup(harness);

    await harness.service.deleteAccount(CREDENTIALS, {
      successors: { [groupId]: "user-b" },
    });

    expect(harness.groups.groups[0]).toMatchObject({
      ownerId: "user-b",
      memberIds: ["user-b"],
    });
    const transfer = harness.calls.indexOf(
      `groups.transferOwnershipForDeletion:user-a:${groupId}:user-b`,
    );
    const leave = harness.calls.indexOf(
      `groups.leaveGroupForDeletion:user-a:${groupId}`,
    );
    expect(transfer).toBeGreaterThan(-1);
    expect(leave).toBeGreaterThan(transfer);
  });

  it("requires a successor for an owned group with more members", async () => {
    const harness = createAccountDeletionHarness();
    seedOwnedSharedGroup(harness);

    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).rejects.toMatchObject({ code: "SUCCESSOR_REQUIRED", step: "successors" });
    expect(
      harness.calls.filter((call) => call.startsWith("repository.")),
    ).toEqual([]);
  });

  it("rejects a successor that is no longer a member", async () => {
    const harness = createAccountDeletionHarness();
    const groupId = seedOwnedSharedGroup(harness);

    await expect(
      harness.service.deleteAccount(CREDENTIALS, {
        successors: { [groupId]: "user-z" },
      }),
    ).rejects.toMatchObject({ code: "INVALID_SUCCESSOR", step: "successors" });
    expect(harness.calls).not.toContain(
      `groups.transferOwnershipForDeletion:user-a:${groupId}:user-z`,
    );
  });

  it("never offers the owner as the successor", async () => {
    const harness = createAccountDeletionHarness();
    const groupId = seedOwnedSharedGroup(harness);

    await expect(
      harness.service.deleteAccount(CREDENTIALS, {
        successors: { [groupId]: "user-a" },
      }),
    ).rejects.toMatchObject({ code: "INVALID_SUCCESSOR" });
  });

  it("deletes a sole-member group with the account", async () => {
    const harness = createAccountDeletionHarness();
    const { own } = seedAccountDeletionGroups(harness);

    await harness.service.deleteAccount(CREDENTIALS);

    expect(harness.calls).toContain(
      `repository.purgeSoleMemberGroup:${own}:user-a`,
    );
    expect(harness.calls).not.toContain(
      `groups.transferOwnershipForDeletion:user-a:${own}:user-b`,
    );
  });
});

describe("AccountDeletionService.deleteAccount retry", () => {
  it("skips the transfer that already happened and finishes", async () => {
    const harness = createAccountDeletionHarness();
    const groupId = seedOwnedSharedGroup(harness);
    harness.repository.failures.set(
      "deleteTransactions",
      new Error("offline"),
    );
    const options = { successors: { [groupId]: "user-b" } };

    await expect(
      harness.service.deleteAccount(CREDENTIALS, options),
    ).rejects.toMatchObject({ code: "DELETE_FAILED", step: "personal-data" });

    harness.repository.failures.clear();
    await expect(
      harness.service.deleteAccount(CREDENTIALS, options),
    ).resolves.toBeUndefined();

    const transfers = harness.calls.filter((call) =>
      call.startsWith("groups.transferOwnershipForDeletion:"),
    );
    expect(transfers).toEqual([
      `groups.transferOwnershipForDeletion:user-a:${groupId}:user-b`,
    ]);
    expect(harness.calls).toContain("auth.deleteCurrentUser");
  });
});
