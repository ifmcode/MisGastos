import { describe, expect, it } from "@jest/globals";

import { buildAccountDeletionBlockers } from "../account-deletion-blockers";
import {
  buildBalances,
  buildFriend,
  buildGroup,
  buildSnapshot,
  VIEWER,
} from "./account-deletion.fixtures";

describe("buildAccountDeletionBlockers ordering", () => {
  it("sorts by id when every compared field ties", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({
          uid: "friend-b",
          displayName: "Ana",
          balances: [{ currency: "EUR", netBalanceCents: 10 }],
        }),
        buildFriend({
          uid: "friend-a",
          displayName: "Ana",
          balances: [{ currency: "EUR", netBalanceCents: 20 }],
        }),
      ],
      groups: [
        buildSnapshot({
          group: buildGroup({
            id: "user-viewer__second",
            name: "Casa",
            memberIds: [VIEWER, "member-1"],
          }),
        }),
        buildSnapshot({
          group: buildGroup({
            id: "user-viewer__first",
            name: "Casa",
            memberIds: [VIEWER, "member-1"],
          }),
        }),
      ],
    });

    expect(status.blockers.map((blocker) => blocker.id)).toEqual([
      "user-viewer__first",
      "user-viewer__second",
      "friend-a",
      "friend-b",
    ]);
  });

  it("sorts deterministically: owned-group, group, friend, name, currency and id", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [
        buildFriend({
          uid: "friend-z",
          displayName: "Zoe",
          balances: [{ currency: "EUR", netBalanceCents: 10 }],
        }),
        buildFriend({
          uid: "friend-a",
          displayName: "Ana",
          balances: [
            { currency: "USD", netBalanceCents: 10 },
            { currency: "EUR", netBalanceCents: 10 },
          ],
        }),
      ],
      groups: [
        buildSnapshot({
          group: buildGroup({
            id: "user-viewer__b",
            name: "Zeta",
            memberIds: [VIEWER, "member-1"],
          }),
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [{ userId: VIEWER, netCents: 300 }],
            },
          ]),
        }),
        buildSnapshot({
          group: buildGroup({
            id: "user-viewer__a",
            name: "Alfa",
            memberIds: [VIEWER, "member-2"],
          }),
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [{ userId: VIEWER, netCents: 50 }],
            },
          ]),
        }),
      ],
    });

    expect(
      status.blockers.map((blocker) => [
        blocker.kind,
        blocker.name,
        blocker.currency,
      ]),
    ).toEqual([
      ["owned-group", "Alfa", null],
      ["owned-group", "Zeta", null],
      ["group", "Alfa", "EUR"],
      ["group", "Zeta", "EUR"],
      ["friend", "Ana", "EUR"],
      ["friend", "Ana", "USD"],
      ["friend", "Zoe", "EUR"],
    ]);
    expect(status.settled).toBe(false);
  });
});
