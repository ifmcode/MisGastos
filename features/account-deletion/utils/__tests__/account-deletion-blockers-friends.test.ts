import { describe, expect, it } from "@jest/globals";

import { buildAccountDeletionBlockers } from "../account-deletion-blockers";
import {
  buildBalances,
  buildFriend,
  buildSnapshot,
  VIEWER,
} from "./account-deletion.fixtures";

describe("buildAccountDeletionBlockers friend balances", () => {
  it("reports a settled account for empty inputs", () => {
    expect(
      buildAccountDeletionBlockers({ viewerUid: VIEWER, friends: [], groups: [] }),
    ).toEqual({ settled: true, blockers: [] });
  });

  it("ignores zero friend and group balances", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({
          balances: [
            { currency: "EUR", netBalanceCents: 0 },
            { currency: "USD", netBalanceCents: 0 },
          ],
        }),
      ],
      groups: [
        buildSnapshot({
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [
                { userId: VIEWER, netCents: 0 },
                { userId: "member-1", netCents: 0 },
              ],
            },
          ]),
        }),
      ],
    });

    expect(status).toEqual({ settled: true, blockers: [] });
  });

  it("reports a positive friend balance", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({ balances: [{ currency: "EUR", netBalanceCents: 1250 }] }),
      ],
      groups: [],
    });

    expect(status.settled).toBe(false);
    expect(status.blockers).toEqual([
      {
        kind: "friend",
        id: "friend-1",
        name: "Ana",
        currency: "EUR",
        netCents: 1250,
      },
    ]);
  });

  it("reports a negative friend balance in more than one currency", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({
          balances: [
            { currency: "EUR", netBalanceCents: -500 },
            { currency: "USD", netBalanceCents: 990 },
          ],
        }),
      ],
      groups: [],
    });

    expect(status.blockers.map((blocker) => blocker.currency)).toEqual([
      "EUR",
      "USD",
    ]);
    expect(status.blockers.map((blocker) => blocker.netCents)).toEqual([
      -500, 990,
    ]);
  });

  it("falls back to the email and then the uid for a friend name", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({
          uid: "friend-blank",
          displayName: "   ",
          email: "blank@example.com",
          balances: [{ currency: "EUR", netBalanceCents: 100 }],
        }),
        buildFriend({
          uid: "friend-uid",
          displayName: null,
          email: "  ",
          balances: [{ currency: "EUR", netBalanceCents: 100 }],
        }),
        buildFriend({
          uid: "friend-malformed",
          displayName: 42 as unknown as string,
          email: "number@example.com",
          balances: [{ currency: "EUR", netBalanceCents: 100 }],
        }),
      ],
      groups: [],
    });

    expect(status.blockers.map((blocker) => blocker.name)).toEqual([
      "blank@example.com",
      "friend-uid",
      "number@example.com",
    ]);
  });
});
