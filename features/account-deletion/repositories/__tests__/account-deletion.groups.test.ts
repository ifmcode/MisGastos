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
  deleteFriendRequestsOperation,
  deleteGroupJoinRequestsOperation,
  deleteReceivedGroupInvitationsOperation,
} from "../account-deletion.groups.operations";

beforeEach(setupAccountDeletionMocks);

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
