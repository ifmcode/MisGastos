import { describe, expect, it } from "@jest/globals";

import { buildAccountDeletionBlockers } from "../account-deletion-blockers";
import {
  buildBalances,
  buildGroup,
  buildSnapshot,
  VIEWER,
} from "./account-deletion.fixtures";

describe("buildAccountDeletionBlockers group balances", () => {
  it("reports the viewer's own net", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [{ userId: VIEWER, netCents: 700 }],
            },
          ]),
        }),
      ],
    });

    expect(status.blockers).toEqual([
      {
        kind: "group",
        id: "user-viewer__group-1",
        name: "Viaje",
        currency: "EUR",
        netCents: 700,
      },
    ]);
  });

  it("ignores debts between other members when the viewer's net is zero", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({
            ownerId: "owner-x",
            memberIds: [VIEWER, "member-1", "member-2"],
          }),
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [
                { userId: VIEWER, netCents: 0 },
                { userId: "member-1", netCents: -100 },
                { userId: "member-2", netCents: 100 },
              ],
            },
          ]),
        }),
      ],
    });

    expect(status).toEqual({ settled: true, blockers: [] });
  });

  it("ignores a group where the viewer has no ledger row", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({
            ownerId: "owner-x",
            memberIds: [VIEWER, "member-1"],
          }),
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [{ userId: "member-1", netCents: -100 }],
            },
          ]),
        }),
      ],
    });

    expect(status).toEqual({ settled: true, blockers: [] });
  });

  it("reports each currency where the viewer is not settled", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({
            ownerId: "owner-x",
            memberIds: [VIEWER, "member-1"],
          }),
          balances: buildBalances([
            {
              currency: "EUR",
              balances: [{ userId: VIEWER, netCents: -250 }],
            },
            {
              currency: "USD",
              balances: [{ userId: VIEWER, netCents: 400 }],
            },
          ]),
        }),
      ],
    });

    expect(status.blockers.map((blocker) => blocker.currency)).toEqual([
      "EUR",
      "USD",
    ]);
  });

  it("blocks an owned group with other members", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({ memberIds: [VIEWER, "member-1"] }),
        }),
      ],
    });

    expect(status.blockers).toEqual([
      {
        kind: "owned-group",
        id: "user-viewer__group-1",
        name: "Viaje",
        currency: null,
        netCents: null,
      },
    ]);
  });

  it("does not block a sole-member owner", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({ memberIds: [VIEWER] }),
        }),
      ],
    });

    expect(status).toEqual({ settled: true, blockers: [] });
  });

  it("does not add an ownership blocker for a non-owner", () => {
    const status = buildAccountDeletionBlockers({
      viewerUid: VIEWER,
      friends: [],
      groups: [
        buildSnapshot({
          group: buildGroup({
            id: "member-1__group-2",
            ownerId: "member-1",
            createdBy: "member-1",
            memberIds: ["member-1", VIEWER],
          }),
        }),
      ],
    });

    expect(status).toEqual({ settled: true, blockers: [] });
  });
});
