import { beforeEach, describe, expect, it } from "@jest/globals";

// Imported first so the Firestore mocks are registered before the modules.
import {
  documentSnapshot,
  missingSnapshot,
  mockDeleteDoc,
  mockGetDoc,
  mockGetDocs,
  mockGetDocsFromServer,
  mockTransactionDelete,
  mockTransactionGet,
  mockTransactionSet,
  mockUpdateDoc,
  mockWhere,
  querySnapshot,
  setupFriendsRepositoryMocks,
} from "./friends-repository.test-helpers";
import { FirebaseFriendsRepository } from "../firebase-friends.repository";
import { syncFriendshipNamesOperation } from "../friends-friendship.operations";

beforeEach(setupFriendsRepositoryMocks);

const friendshipData = {
  memberIds: ["user-a", "user-b"],
  requesterId: "user-a",
  recipientId: "user-b",
  requesterName: null,
  recipientName: null,
  createdAt: "2026-11-14T10:00:00.000Z",
  updatedAt: "2026-11-14T10:00:00.000Z",
};

const pendingRequestData = {
  requesterId: "user-a",
  recipientId: "user-b",
  participantIds: ["user-a", "user-b"],
  status: "pending",
  createdAt: "2026-11-14T10:00:00.000Z",
  updatedAt: "2026-11-14T10:00:00.000Z",
};

describe("FirebaseFriendsRepository friendships", () => {
  it("reads a friendship by pair id", async () => {
    mockGetDoc.mockResolvedValue(
      documentSnapshot("user-a__user-b", friendshipData),
    );

    await expect(
      new FirebaseFriendsRepository().getFriendship("user-a__user-b"),
    ).resolves.toEqual({ id: "user-a__user-b", ...friendshipData });
  });

  it("returns null when the friendship does not exist", async () => {
    mockGetDoc.mockResolvedValue(missingSnapshot());

    await expect(
      new FirebaseFriendsRepository().getFriendship("user-a__user-b"),
    ).resolves.toBeNull();
  });

  it("lists friendships by member and drops unmappable documents", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        { id: "user-a__user-b", data: () => friendshipData },
        { id: "broken", data: () => ({}) },
      ]),
    );

    const friendships = await new FirebaseFriendsRepository().getFriendships(
      "user-a",
    );

    expect(mockWhere).toHaveBeenCalledWith(
      "memberIds",
      "array-contains",
      "user-a",
    );
    expect(friendships).toEqual([{ id: "user-a__user-b", ...friendshipData }]);
  });

  it("deletes a friendship document", async () => {
    mockDeleteDoc.mockResolvedValue(undefined);

    await new FirebaseFriendsRepository().deleteFriendship("user-a__user-b");

    expect(mockDeleteDoc).toHaveBeenCalledWith({
      path: "friendships/user-a__user-b",
    });
  });
});

describe("FirebaseFriendsRepository acceptFriendRequest", () => {
  it("creates the friendship and deletes the pending request atomically", async () => {
    mockTransactionGet.mockResolvedValue(
      documentSnapshot("user-a__user-b", pendingRequestData),
    );

    const friendship = await new FirebaseFriendsRepository().acceptFriendRequest(
      "user-b",
      "user-a__user-b",
    );

    expect(mockTransactionSet).toHaveBeenCalledWith(
      { path: "friendships/user-a__user-b" },
      {
        memberIds: ["user-a", "user-b"],
        requesterId: "user-a",
        recipientId: "user-b",
        requesterName: null,
        recipientName: null,
        createdAt: expect.any(String),
      },
    );
    expect(mockTransactionDelete).toHaveBeenCalledWith({
      path: "friendRequests/user-a__user-b",
    });
    expect(friendship).toMatchObject({
      id: "user-a__user-b",
      memberIds: ["user-a", "user-b"],
      recipientId: "user-b",
    });
  });

  it("snapshots both display names inside the accept transaction", async () => {
    mockTransactionGet
      .mockResolvedValueOnce(
        documentSnapshot("user-a__user-b", pendingRequestData),
      )
      .mockResolvedValueOnce(
        documentSnapshot("user-a", { displayName: " Ada " }),
      )
      .mockResolvedValueOnce(
        documentSnapshot("user-b", { displayName: "Bea" }),
      );

    const friendship = await new FirebaseFriendsRepository().acceptFriendRequest(
      "user-b",
      "user-a__user-b",
    );

    expect(mockTransactionSet).toHaveBeenCalledWith(
      { path: "friendships/user-a__user-b" },
      expect.objectContaining({
        requesterName: "Ada",
        recipientName: "Bea",
      }),
    );
    expect(friendship.requesterName).toBe("Ada");
    expect(friendship.recipientName).toBe("Bea");
  });

  it("writes null names when a public profile is missing", async () => {
    mockTransactionGet
      .mockResolvedValueOnce(
        documentSnapshot("user-a__user-b", pendingRequestData),
      )
      .mockResolvedValueOnce(missingSnapshot())
      .mockResolvedValueOnce(missingSnapshot());

    const friendship = await new FirebaseFriendsRepository().acceptFriendRequest(
      "user-b",
      "user-a__user-b",
    );

    expect(friendship.requesterName).toBeNull();
    expect(friendship.recipientName).toBeNull();
  });

  it("fails when the request is missing", async () => {
    mockTransactionGet.mockResolvedValue(missingSnapshot());

    await expect(
      new FirebaseFriendsRepository().acceptFriendRequest(
        "user-b",
        "user-a__user-b",
      ),
    ).rejects.toMatchObject({ code: "REQUEST_NOT_FOUND" });
    expect(mockTransactionSet).not.toHaveBeenCalled();
  });

  it("fails when the request cannot be mapped", async () => {
    mockTransactionGet.mockResolvedValue(
      documentSnapshot("user-a__user-b", { recipientId: "user-b" }),
    );

    await expect(
      new FirebaseFriendsRepository().acceptFriendRequest(
        "user-b",
        "user-a__user-b",
      ),
    ).rejects.toMatchObject({ code: "REQUEST_NOT_FOUND" });
  });

  it("fails when the viewer is not a participant", async () => {
    mockTransactionGet.mockResolvedValue(
      documentSnapshot("user-a__user-b", pendingRequestData),
    );

    await expect(
      new FirebaseFriendsRepository().acceptFriendRequest(
        "user-c",
        "user-a__user-b",
      ),
    ).rejects.toMatchObject({ code: "NOT_REQUEST_RECIPIENT" });
  });

  it("fails when the viewer is the sender", async () => {
    mockTransactionGet.mockResolvedValue(
      documentSnapshot("user-a__user-b", pendingRequestData),
    );

    await expect(
      new FirebaseFriendsRepository().acceptFriendRequest(
        "user-a",
        "user-a__user-b",
      ),
    ).rejects.toMatchObject({ code: "NOT_REQUEST_RECIPIENT" });
  });

  it("fails when the request is not pending anymore", async () => {
    mockTransactionGet.mockResolvedValue(
      documentSnapshot("user-a__user-b", {
        ...pendingRequestData,
        status: "cancelled",
      }),
    );

    await expect(
      new FirebaseFriendsRepository().acceptFriendRequest(
        "user-b",
        "user-a__user-b",
      ),
    ).rejects.toMatchObject({ code: "REQUEST_NOT_PENDING" });
    expect(mockTransactionDelete).not.toHaveBeenCalled();
  });
});

describe("syncFriendshipNamesOperation", () => {
  const stored = (overrides: Record<string, unknown> = {}) => ({
    memberIds: ["user-a", "user-b"],
    requesterId: "user-a",
    recipientId: "user-b",
    requesterName: "Viejo",
    recipientName: "Vieja",
    createdAt: "2026-11-14T10:00:00.000Z",
    ...overrides,
  });

  it("writes only the caller's changed field", async () => {
    mockGetDocsFromServer.mockResolvedValue(
      querySnapshot([
        {
          id: "user-a__user-b",
          ref: { path: "friendships/user-a__user-b" },
          data: () => stored(),
        },
        {
          id: "user-a__user-c",
          ref: { path: "friendships/user-a__user-c" },
          data: () =>
            stored({
              memberIds: ["user-a", "user-c"],
              recipientId: "user-c",
              requesterName: "Nuevo",
            }),
        },
      ]),
    );

    await syncFriendshipNamesOperation("user-a", " Nuevo ");

    expect(mockWhere).toHaveBeenCalledWith(
      "memberIds",
      "array-contains",
      "user-a",
    );
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "friendships/user-a__user-b" },
      { requesterName: "Nuevo", updatedAt: expect.any(String) },
    );
  });

  it("updates the recipient field of the caller", async () => {
    mockGetDocsFromServer.mockResolvedValue(
      querySnapshot([
        {
          id: "user-a__user-b",
          ref: { path: "friendships/user-a__user-b" },
          data: () =>
            stored({ requesterId: "user-b", recipientId: "user-a" }),
        },
      ]),
    );

    await syncFriendshipNamesOperation("user-a", "Nuevo");

    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "friendships/user-a__user-b" },
      { recipientName: "Nuevo", updatedAt: expect.any(String) },
    );
  });

  it("reads nothing for a blank name", async () => {
    await syncFriendshipNamesOperation("user-a", "   ");

    expect(mockGetDocsFromServer).not.toHaveBeenCalled();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("rejects an offline or failed server read without writing", async () => {
    const offline = Object.assign(new Error("offline"), {
      code: "unavailable",
    });
    mockGetDocsFromServer.mockRejectedValue(offline);

    await expect(
      syncFriendshipNamesOperation("user-a", "Nuevo"),
    ).rejects.toBe(offline);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});
