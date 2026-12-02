import { beforeEach, describe, expect, it } from "@jest/globals";

import {
  documentSnapshot,
  mockBatches,
  mockCollection,
  mockGetDocs,
  mockQuery,
  mockWhere,
  querySnapshot,
  setupAccountDeletionMocks,
} from "./account-deletion.test-helpers";
import {
  anonymizeGroupActivityOperation,
  deleteFriendRequestsOperation,
  deleteGroupJoinRequestsOperation,
  deleteReceivedGroupInvitationsOperation,
} from "../account-deletion.groups.operations";

beforeEach(setupAccountDeletionMocks);

const GROUP_ID = "user-a__group-1";

describe("pending request purge operations", () => {
  it("deletes only pending friend requests where the uid is a participant", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        documentSnapshot("pending-1", { status: "pending" }),
        documentSnapshot("rejected-1", { status: "rejected" }),
        documentSnapshot("cancelled-1", { status: "cancelled" }),
      ]),
    );

    await deleteFriendRequestsOperation("user-1");

    expect(mockCollection).toHaveBeenCalledWith({}, "friendRequests");
    expect(mockWhere).toHaveBeenCalledWith(
      "participantIds",
      "array-contains",
      "user-1",
    );
    expect(mockBatches[0].deletes).toEqual([{ id: "pending-1" }]);
  });

  it("deletes received group invitations", async () => {
    await deleteReceivedGroupInvitationsOperation("user-1");

    expect(mockCollection).toHaveBeenCalledWith({}, "groupInvitations");
    expect(mockWhere).toHaveBeenCalledWith("inviteeId", "==", "user-1");
  });

  it("deletes the join requests opened by the account", async () => {
    await deleteGroupJoinRequestsOperation("user-1");

    expect(mockCollection).toHaveBeenCalledWith({}, "groupJoinRequests");
    expect(mockWhere).toHaveBeenCalledWith("requesterId", "==", "user-1");
  });
});

describe("anonymizeGroupActivityOperation", () => {
  it("updates only the matching name snapshots to null", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        documentSnapshot("event-1", {
          targetUserId: "user-1",
          targetName: "Ana",
        }),
        documentSnapshot("event-2", {
          targetUserId: "user-2",
          targetName: "Bea",
        }),
        documentSnapshot("event-3", {
          targetUserId: "user-1",
          targetName: null,
        }),
      ]),
    );

    await anonymizeGroupActivityOperation(GROUP_ID, "user-1");

    expect(mockCollection).toHaveBeenCalledWith(
      {},
      "groups",
      GROUP_ID,
      "activity",
    );
    expect(mockBatches).toHaveLength(1);
    expect(mockBatches[0].updates).toEqual([
      { ref: { id: "event-1" }, data: { targetName: null } },
    ]);
  });

  it("writes nothing when no snapshot matches", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        documentSnapshot("event-1", {
          targetUserId: "user-2",
          targetName: "Bea",
        }),
      ]),
    );

    await anonymizeGroupActivityOperation(GROUP_ID, "user-1");

    expect(mockBatches).toEqual([]);
  });
});
