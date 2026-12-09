import { beforeEach, describe, expect, it } from "@jest/globals";

import type { FriendLedgerEntry } from "@/features/friends/types/friend.types";

import { SettlementsService } from "../settlements.service";
import {
  FakeSettlementsRepository,
  fakeFriendsRepository,
  fakeLedgerRepository,
} from "./settlement-service.fakes";

let repository: FakeSettlementsRepository;

function entry(
  overrides: Partial<FriendLedgerEntry> = {},
): FriendLedgerEntry {
  return {
    id: "expense-entry",
    fromUserId: "user-a",
    toUserId: "user-b",
    amountCents: 1000,
    currency: "EUR",
    deletedAt: null,
    ...overrides,
  };
}

function buildService(
  entries: FriendLedgerEntry[],
  isFriend = true,
  profile: unknown = null,
): SettlementsService {
  repository = new FakeSettlementsRepository();

  return new SettlementsService(
    repository,
    fakeFriendsRepository(isFriend, profile),
    fakeLedgerRepository(entries),
  );
}

describe("writeOffSettlement - deleted user owed the viewer", () => {
  it("writes off the full debt without a wallet or notification", async () => {
    const service = buildService([
      entry({ fromUserId: "deleted", toUserId: "viewer", amountCents: 1234 }),
    ]);

    const settlement = await service.writeOffSettlement(
      "viewer",
      "deleted",
      "EUR",
    );

    expect(repository.created[0].dto).toMatchObject({
      participantIds: ["deleted", "viewer"],
      pairId: "deleted__viewer",
      fromUserId: "deleted",
      toUserId: "viewer",
      amountCents: 1234,
      currency: "EUR",
      note: "",
      createdBy: "viewer",
      deletedAt: null,
      receiverWalletId: null,
      receiverCategoryId: null,
      receiverTransactionId: null,
      writeOff: true,
    });
    expect(repository.created[0].notification).toBeUndefined();
    expect(settlement.writeOff).toBe(true);
  });
});

describe("writeOffSettlement - viewer owed the deleted user", () => {
  it("reverses the direction from the retained ledger", async () => {
    const service = buildService([
      entry({ fromUserId: "viewer", toUserId: "deleted", amountCents: 2500 }),
    ]);

    await service.writeOffSettlement("viewer", "deleted", "EUR");

    expect(repository.created[0].dto).toMatchObject({
      fromUserId: "viewer",
      toUserId: "deleted",
      amountCents: 2500,
      writeOff: true,
      receiverWalletId: null,
    });
  });
});

describe("writeOffSettlement - guards", () => {
  it("rejects a live counterparty with a public profile", async () => {
    const service = buildService([entry()], true, { uid: "user-b" });

    await expect(
      service.writeOffSettlement("user-a", "user-b", "EUR"),
    ).rejects.toMatchObject({ code: "WRITE_OFF_NOT_ALLOWED" });
    expect(repository.created).toHaveLength(0);
  });

  it("rejects a currency without debt", async () => {
    const service = buildService([entry()]);

    await expect(
      service.writeOffSettlement("user-a", "user-b", "USD"),
    ).rejects.toMatchObject({ code: "NO_DEBT" });
  });

  it("rejects a settled pair", async () => {
    const service = buildService([]);

    await expect(
      service.writeOffSettlement("user-a", "user-b", "EUR"),
    ).rejects.toMatchObject({ code: "NO_DEBT" });
  });

  it("requires the retained friendship", async () => {
    const service = buildService([entry()], false);

    await expect(
      service.writeOffSettlement("user-a", "user-b", "EUR"),
    ).rejects.toMatchObject({ code: "FRIEND_NOT_FOUND" });
  });

  it("requires a signed-in viewer", async () => {
    const service = buildService([entry()]);

    await expect(
      service.writeOffSettlement("  ", "user-b", "EUR"),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
  });
});
