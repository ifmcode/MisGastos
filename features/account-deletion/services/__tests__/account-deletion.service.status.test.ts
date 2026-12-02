import { describe, expect, it } from "@jest/globals";

import type { Friend } from "@/features/friends/types/friend.types";
import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";

import { createAccountDeletionHarness, buildGroup } from "./account-deletion.harness";

const NOW = "2026-11-30T10:00:00.000Z";

function friend(overrides: Partial<Friend> = {}): Friend {
  return {
    uid: "friend-1",
    displayName: "Ana",
    email: "ana@example.com",
    balances: [],
    since: NOW,
    ...overrides,
  };
}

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

  it("builds blockers from the live friend and group ledgers", async () => {
    const { service, friends, groups, groupExpenses } =
      createAccountDeletionHarness();
    const group = buildGroup({
      ownerId: "user-b",
      memberIds: ["user-b", "user-a"],
    });
    const balances: GroupBalances = {
      currencies: [
        {
          currency: "EUR",
          balances: [
            { userId: "user-a", netCents: -250 },
            { userId: "user-b", netCents: 250 },
          ],
        },
      ],
      debts: [],
      simplifyDebts: true,
    };
    friends.overview = {
      friends: [
        friend({ balances: [{ currency: "USD", netBalanceCents: 1200 }] }),
      ],
      incoming: [],
      outgoing: [],
    };
    groups.groups = [group];
    groupExpenses.balances.set(group.id, balances);

    const status = await service.loadStatus(" user-a ");

    expect(status.settled).toBe(false);
    expect(status.blockers).toEqual([
      {
        kind: "group",
        id: "user-b__group-1",
        name: "Viaje",
        currency: "EUR",
        netCents: -250,
      },
      {
        kind: "friend",
        id: "friend-1",
        name: "Ana",
        currency: "USD",
        netCents: 1200,
      },
    ]);
  });

  it("reports a settled account for empty live data", async () => {
    const { service } = createAccountDeletionHarness();

    await expect(service.loadStatus("user-a")).resolves.toEqual({
      settled: true,
      blockers: [],
    });
  });
});
