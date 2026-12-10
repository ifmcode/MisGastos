import { beforeEach, describe, expect, it } from "@jest/globals";

// Imported first so the Firestore mocks are registered before the modules.
import {
  documentSnapshot,
  missingSnapshot,
  mockGetDoc,
  mockSetDoc,
  mockUpdateDoc,
  setupFriendsRepositoryMocks,
} from "./friends-repository.test-helpers";
import { FirebaseFriendsRepository } from "../firebase-friends.repository";

beforeEach(setupFriendsRepositoryMocks);

const profileData = {
  uid: "user-1",
  displayName: "Ada",
  email: "ada@example.com",
  createdAt: "2026-11-14T10:00:00.000Z",
  updatedAt: "2026-11-14T10:00:00.000Z",
};

const indexData = {
  uid: "user-1",
  createdAt: "2026-11-14T10:00:00.000Z",
  updatedAt: "2026-11-14T10:00:00.000Z",
};

describe("FirebaseFriendsRepository public profiles", () => {
  it("reads a profile by uid", async () => {
    mockGetDoc.mockResolvedValue(
      documentSnapshot("user-1", profileData),
    );

    const profile = await new FirebaseFriendsRepository().getPublicProfile(
      "user-1",
    );

    expect(profile).toEqual(profileData);
  });

  it("returns null when the profile does not exist", async () => {
    mockGetDoc.mockResolvedValue(missingSnapshot());

    await expect(
      new FirebaseFriendsRepository().getPublicProfile("user-1"),
    ).resolves.toBeNull();
  });

  it("resolves the profile through the normalized email index", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("ada@example.com", indexData))
      .mockResolvedValueOnce(documentSnapshot("user-1", profileData));

    const profile = await new FirebaseFriendsRepository().findPublicProfileByEmail(
      "  Ada@Example.COM ",
    );

    expect(mockGetDoc.mock.calls[0][0]).toEqual({
      path: "emailIndex/ada@example.com",
    });
    expect(mockGetDoc.mock.calls[1][0]).toEqual({
      path: "publicProfiles/user-1",
    });
    expect(profile).toEqual(profileData);
  });

  it("returns null when the indexed profile uses another email", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("ada@example.com", indexData))
      .mockResolvedValueOnce(
        documentSnapshot("user-1", {
          ...profileData,
          email: "new@example.com",
        }),
      );

    await expect(
      new FirebaseFriendsRepository().findPublicProfileByEmail(
        "ada@example.com",
      ),
    ).resolves.toBeNull();
  });

  it("returns null and skips the profile read when the index is missing", async () => {
    mockGetDoc.mockResolvedValueOnce(missingSnapshot());

    await expect(
      new FirebaseFriendsRepository().findPublicProfileByEmail(
        "nobody@example.com",
      ),
    ).resolves.toBeNull();
    expect(mockGetDoc).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["missing", {}],
    ["empty", { uid: "" }],
  ])("returns null when the index uid is %s", async (_label, data) => {
    mockGetDoc.mockResolvedValueOnce(documentSnapshot("ada@example.com", data));

    await expect(
      new FirebaseFriendsRepository().findPublicProfileByEmail(
        "ada@example.com",
      ),
    ).resolves.toBeNull();
    expect(mockGetDoc).toHaveBeenCalledTimes(1);
  });

  it("returns null when the indexed profile is missing", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("ada@example.com", indexData))
      .mockResolvedValueOnce(missingSnapshot());

    await expect(
      new FirebaseFriendsRepository().findPublicProfileByEmail(
        "ada@example.com",
      ),
    ).resolves.toBeNull();
  });

  it("resolves several profiles and skips unknown uids", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("user-1", profileData))
      .mockResolvedValueOnce(missingSnapshot());

    const profiles = await new FirebaseFriendsRepository().getPublicProfiles([
      "user-1",
      "user-2",
    ]);

    expect(profiles).toEqual([profileData]);
  });

  it("creates the profile and its email index when both are missing", async () => {
    mockGetDoc
      .mockResolvedValueOnce(missingSnapshot())
      .mockResolvedValueOnce(missingSnapshot());
    mockSetDoc.mockResolvedValue(undefined);

    const profile = await new FirebaseFriendsRepository().ensurePublicProfile({
      uid: "user-1",
      displayName: "Ada",
      email: "ada@example.com",
    });

    expect(mockSetDoc).toHaveBeenCalledTimes(2);
    expect(mockSetDoc).toHaveBeenCalledWith(
      { path: "publicProfiles/user-1" },
      {
        uid: "user-1",
        displayName: "Ada",
        email: "ada@example.com",
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    );
    expect(mockSetDoc).toHaveBeenCalledWith(
      { path: "emailIndex/ada@example.com" },
      {
        uid: "user-1",
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    );
    expect(mockUpdateDoc).not.toHaveBeenCalled();
    expect(profile).toMatchObject({ uid: "user-1", displayName: "Ada" });
  });

  it("refreshes the profile and the existing index without recreating them", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("user-1", profileData))
      .mockResolvedValueOnce(documentSnapshot("ada@example.com", indexData));
    mockUpdateDoc.mockResolvedValue(undefined);

    const profile = await new FirebaseFriendsRepository().ensurePublicProfile({
      uid: "user-1",
      displayName: null,
      email: "ada@example.com",
    });

    expect(mockUpdateDoc).toHaveBeenCalledTimes(2);
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "publicProfiles/user-1" },
      {
        displayName: null,
        email: "ada@example.com",
        updatedAt: expect.any(String),
      },
    );
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "emailIndex/ada@example.com" },
      { uid: "user-1", updatedAt: expect.any(String) },
    );
    expect(mockSetDoc).not.toHaveBeenCalled();
    expect(profile).toMatchObject({
      uid: "user-1",
      email: "ada@example.com",
      createdAt: "2026-11-14T10:00:00.000Z",
    });
  });

  it("creates a missing index while refreshing an existing profile", async () => {
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("user-1", profileData))
      .mockResolvedValueOnce(missingSnapshot());
    mockUpdateDoc.mockResolvedValue(undefined);
    mockSetDoc.mockResolvedValue(undefined);

    await new FirebaseFriendsRepository().ensurePublicProfile({
      uid: "user-1",
      displayName: "Ada",
      email: "ada@example.com",
    });

    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "publicProfiles/user-1" },
      expect.objectContaining({ displayName: "Ada" }),
    );
    expect(mockSetDoc).toHaveBeenCalledWith(
      { path: "emailIndex/ada@example.com" },
      {
        uid: "user-1",
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    );
  });

  it("rejects when the email index write fails after the profile update", async () => {
    const failure = new Error("index offline");
    mockGetDoc
      .mockResolvedValueOnce(documentSnapshot("user-1", profileData))
      .mockResolvedValueOnce(documentSnapshot("ada@example.com", indexData));
    mockUpdateDoc
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(failure);

    await expect(
      new FirebaseFriendsRepository().ensurePublicProfile({
        uid: "user-1",
        displayName: "Ada",
        email: "ada@example.com",
      }),
    ).rejects.toBe(failure);
    expect(mockUpdateDoc).toHaveBeenCalledTimes(2);
  });

  it("propagates Firestore failures", async () => {
    const failure = new Error("offline");
    mockGetDoc.mockRejectedValue(failure);

    await expect(
      new FirebaseFriendsRepository().getPublicProfile("user-1"),
    ).rejects.toBe(failure);
  });
});
