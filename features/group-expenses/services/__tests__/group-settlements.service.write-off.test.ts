import { describe, expect, it } from "@jest/globals";

import {
  GROUP_ID,
  buildGroup,
  createDebtHarness,
  createHarness,
} from "./group-settlements-service.harness";

/** Group where `user-c` was deleted: outside `memberIds`, still in the ledger. */
function orphanHarness(deletedOwesViewer: boolean) {
  const harness = createHarness();
  harness.groups.seedGroup(
    buildGroup({ memberIds: ["user-a", "user-b"] }),
  );

  harness.expenses.seed({
    id: "orphan-debt",
    groupId: GROUP_ID,
    payerId: deletedOwesViewer ? "user-b" : "user-c",
    amountCents: 1234,
    currency: "EUR",
    splitMode: "equal",
    participants: deletedOwesViewer
      ? [{ userId: "user-c", shareCents: 1234 }]
      : [{ userId: "user-b", shareCents: 1234 }],
    description: "Old dinner",
    date: "2026-11-10",
    walletId: null,
    categoryId: null,
    linkedTransactionId: null,
    createdBy: "user-a",
    createdAt: "2026-11-10T10:00:00.000Z",
    updatedAt: "2026-11-10T10:00:00.000Z",
    deletedAt: null,
    revision: 0,
  });

  return harness;
}

describe("writeOffGroupSettlement - deleted member owed the viewer", () => {
  it("writes off the full pair debt with no wallet or notification", async () => {
    const { repository, service } = orphanHarness(true);

    const settlement = await service.writeOffGroupSettlement(
      "user-b",
      GROUP_ID,
      "user-c",
      "EUR",
    );

    const { dto, notification } = repository.createCalls[0];
    expect(dto).toMatchObject({
      groupId: GROUP_ID,
      participantIds: ["user-b", "user-c"],
      pairId: "user-b__user-c",
      fromUserId: "user-c",
      toUserId: "user-b",
      amountCents: 1234,
      currency: "EUR",
      note: "",
      createdBy: "user-b",
      deletedAt: null,
      receiverWalletId: null,
      receiverCategoryId: null,
      receiverTransactionId: null,
      writeOff: true,
    });
    expect(notification).toBeUndefined();
    expect(settlement.writeOff).toBe(true);
  });
});

describe("writeOffGroupSettlement - viewer owed the deleted member", () => {
  it("reverses the direction from the stored pair ledger", async () => {
    const { repository, service } = orphanHarness(false);

    await service.writeOffGroupSettlement("user-b", GROUP_ID, "user-c", "EUR");

    expect(repository.createCalls[0].dto).toMatchObject({
      fromUserId: "user-b",
      toUserId: "user-c",
      amountCents: 1234,
      writeOff: true,
      receiverWalletId: null,
    });
  });
});

describe("writeOffGroupSettlement - guards", () => {
  it("rejects a live member as counterparty", async () => {
    const { repository, profiles, service } = createDebtHarness();

    await expect(
      service.writeOffGroupSettlement("user-b", GROUP_ID, "user-c", "EUR"),
    ).rejects.toMatchObject({ code: "WRITE_OFF_NOT_ALLOWED" });
    expect(repository.createCalls).toEqual([]);
    // The membership guard rejects before any profile read.
    expect(profiles.calls).toEqual([]);
  });

  it("rejects a live counterparty that is no longer a group member", async () => {
    const { repository, profiles, service } = orphanHarness(true);
    // user-c left the group but the account still exists: `memberIds` alone
    // would accept the write-off against a live balance.
    profiles.seedLiveProfile("user-c");

    await expect(
      service.writeOffGroupSettlement("user-b", GROUP_ID, "user-c", "EUR"),
    ).rejects.toMatchObject({ code: "WRITE_OFF_NOT_ALLOWED" });
    expect(profiles.calls).toEqual(["user-c"]);
    expect(repository.createCalls).toEqual([]);
  });

  it("allows the write-off when the counterparty has no profile", async () => {
    const { repository, profiles, service } = orphanHarness(true);

    const settlement = await service.writeOffGroupSettlement(
      "user-b",
      GROUP_ID,
      "user-c",
      "EUR",
    );

    expect(profiles.calls).toEqual(["user-c"]);
    expect(repository.createCalls).toHaveLength(1);
    expect(settlement.writeOff).toBe(true);
  });

  it("rejects a viewer outside the group", async () => {
    const { service } = orphanHarness(true);

    await expect(
      service.writeOffGroupSettlement("user-z", GROUP_ID, "user-c", "EUR"),
    ).rejects.toMatchObject({ code: "NOT_GROUP_MEMBER" });
  });

  it("rejects a pair with no outstanding debt", async () => {
    const harness = createHarness();
    harness.groups.seedGroup(buildGroup({ memberIds: ["user-a", "user-b"] }));

    await expect(
      harness.service.writeOffGroupSettlement(
        "user-b",
        GROUP_ID,
        "user-c",
        "EUR",
      ),
    ).rejects.toMatchObject({ code: "NO_DEBT" });
  });

  it("requires a signed-in viewer", async () => {
    const { service } = orphanHarness(true);

    await expect(
      service.writeOffGroupSettlement("  ", GROUP_ID, "user-c", "EUR"),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
  });
});
