import { describe, expect, it } from "@jest/globals";

import {
  buildFriend,
  buildGroup,
  createAccountDeletionHarness,
  seedSharedGroupBalances,
} from "./account-deletion.harness";

const CREDENTIALS = { method: "password", password: "secret" } as const;

describe("AccountDeletionService.deleteAccount balance blockers", () => {
  it("blocks an unsettled friend balance", async () => {
    const harness = createAccountDeletionHarness();
    harness.friends.overview = {
      friends: [
        buildFriend({ balances: [{ currency: "EUR", netBalanceCents: 900 }] }),
      ],
      incoming: [],
      outgoing: [],
    };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "BALANCE_NOT_SETTLED",
    });
    expect(
      harness.calls.filter((call) => call.startsWith("repository.")),
    ).toEqual([]);
  });

  it("ignores an unsettled group net between other members", async () => {
    const harness = createAccountDeletionHarness();
    seedSharedGroupBalances(harness, {
      currencies: [
        {
          currency: "EUR",
          balances: [
            { userId: "user-a", netCents: 0 },
            { userId: "user-b", netCents: -300 },
          ],
        },
      ],
      debts: [],
      simplifyDebts: true,
    });

    await expect(
      harness.service.deleteAccount(CREDENTIALS),
    ).resolves.toBeUndefined();
  });

  it("blocks the viewer's own unsettled group net", async () => {
    const harness = createAccountDeletionHarness();
    seedSharedGroupBalances(harness, {
      currencies: [
        {
          currency: "EUR",
          balances: [
            { userId: "user-a", netCents: -300 },
            { userId: "user-b", netCents: 300 },
          ],
        },
      ],
      debts: [],
      simplifyDebts: true,
    });

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "BALANCE_NOT_SETTLED",
    });
  });

  it("blocks an owned group before reporting a balance blocker", async () => {
    const harness = createAccountDeletionHarness();
    const group = buildGroup({ memberIds: ["user-a", "user-b"] });
    harness.groups.groups = [group];
    harness.friends.overview = {
      friends: [
        buildFriend({ balances: [{ currency: "EUR", netBalanceCents: 100 }] }),
      ],
      incoming: [],
      outgoing: [],
    };

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "OWNED_GROUP",
    });
  });

  it("wraps a failed status read as DELETE_FAILED", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("firestore down");
    harness.friends.failure = cause;

    await expect(harness.service.deleteAccount(CREDENTIALS)).rejects.toMatchObject({
      code: "DELETE_FAILED",
      step: "status",
      cause,
    });
  });
});
