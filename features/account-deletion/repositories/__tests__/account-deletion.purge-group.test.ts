import { beforeEach, describe, expect, it } from "@jest/globals";

import {
  collectionPaths,
  documentSnapshot,
  mockBatches,
  mockDeleteDoc,
  mockDoc,
  mockGetDocs,
  mockWhere,
  querySnapshot,
  setupAccountDeletionMocks,
} from "./account-deletion.test-helpers";
import type { Group } from "@/features/groups/types/group.types";
import { purgeSoleMemberGroupOperation } from "../account-deletion.purge-group.operation";

beforeEach(setupAccountDeletionMocks);

const GROUP: Group = {
  id: "user-a__group-1",
  ownerId: "user-a",
  createdBy: "user-a",
  memberIds: ["user-a"],
  name: "Viaje",
  description: null,
  defaultCurrency: "EUR",
  joinCode: "ABCD2345",
  memberNames: {},
  simplifyDebts: true,
  createdAt: "2026-11-30T10:00:00.000Z",
  updatedAt: "2026-11-30T10:00:00.000Z",
};

describe("purgeSoleMemberGroupOperation", () => {
  it("deletes only the account's ledger rows, then the code and the group", async () => {
    mockGetDocs
      .mockResolvedValueOnce(
        querySnapshot([
          documentSnapshot("activity-1"),
          documentSnapshot("activity-2"),
        ]),
      )
      .mockResolvedValueOnce(
        querySnapshot([
          documentSnapshot("own-expense", {
            createdBy: "user-a",
            payerId: "user-b",
          }),
          documentSnapshot("paid-expense", {
            createdBy: "user-b",
            payerId: "user-a",
          }),
          documentSnapshot("former-expense", {
            createdBy: "user-b",
            payerId: "user-b",
          }),
        ]),
      )
      .mockResolvedValueOnce(
        querySnapshot([
          documentSnapshot("own-settlement", {
            createdBy: "user-b",
            fromUserId: "user-b",
            toUserId: "user-a",
          }),
          documentSnapshot("former-settlement", {
            createdBy: "user-b",
            fromUserId: "user-b",
            toUserId: "user-c",
          }),
        ]),
      )
      .mockResolvedValue(querySnapshot([]));

    await purgeSoleMemberGroupOperation(GROUP, "user-a");

    expect(collectionPaths()).toEqual([
      "groups/user-a__group-1/activity",
      "groupExpenses",
      "groupSettlements",
      "groupInvitations",
      "groupJoinRequests",
    ]);
    expect(mockWhere.mock.calls).toEqual([
      ["groupId", "==", GROUP.id],
      ["groupId", "==", GROUP.id],
      ["groupId", "==", GROUP.id],
      ["groupId", "==", GROUP.id],
    ]);
    expect(mockBatches.map((batch) => batch.deletes)).toEqual([
      [{ id: "activity-1" }, { id: "activity-2" }],
      [{ id: "own-expense" }, { id: "paid-expense" }],
      [{ id: "own-settlement" }],
    ]);
    expect(mockDoc.mock.calls).toEqual([
      [{}, "groupCodes", "ABCD2345"],
      [{}, "groups", GROUP.id],
    ]);
    expect(mockDeleteDoc.mock.calls.map((call) => call[0])).toEqual([
      { kind: "doc", path: "groupCodes/ABCD2345", id: "ABCD2345" },
      { kind: "doc", path: `groups/${GROUP.id}`, id: GROUP.id },
    ]);
  });

  it("skips the join-code projection when the group has no code", async () => {
    await purgeSoleMemberGroupOperation({ ...GROUP, joinCode: null }, "user-a");

    expect(mockDeleteDoc).toHaveBeenCalledTimes(1);
    expect(mockDeleteDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: `groups/${GROUP.id}` }),
    );
  });
});
