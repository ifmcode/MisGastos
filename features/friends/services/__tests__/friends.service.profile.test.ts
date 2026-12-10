import { describe, expect, it } from "@jest/globals";

import { FriendValidationError } from "../friend.errors";
import { FriendsService } from "../friends.service";
import type { IProfileNameSyncPort } from "../profile-name-sync.port";
import {
  FakeFriendLedgerRepository,
  FakeFriendsRepository,
} from "./friends-service.fakes";

class FakeProfileNameSync implements IProfileNameSyncPort {
  readonly calls: Array<{ uid: string; displayName: string | null }> = [];
  failure: Error | null = null;

  async syncMemberNames(
    uid: string,
    displayName: string | null,
  ): Promise<void> {
    this.calls.push({ uid, displayName });
    if (this.failure) throw this.failure;
  }
}

function createService() {
  const repository = new FakeFriendsRepository();
  const ledger = new FakeFriendLedgerRepository();
  const profileNames = new FakeProfileNameSync();

  return {
    repository,
    profileNames,
    service: new FriendsService(repository, ledger, profileNames),
  };
}

describe("FriendsService.ensurePublicProfile", () => {
  it("normalizes the identity before writing it", async () => {
    const { repository, service } = createService();

    const profile = await service.ensurePublicProfile({
      uid: " user-1 ",
      displayName: "  Ada Lovelace ",
      email: " ADA@Example.com ",
    });

    expect(repository.publicProfileCalls).toEqual([
      {
        uid: "user-1",
        displayName: "Ada Lovelace",
        email: "ada@example.com",
      },
    ]);
    expect(profile).toMatchObject({
      uid: "user-1",
      displayName: "Ada Lovelace",
      email: "ada@example.com",
    });
  });

  it("keeps a missing display name as null", async () => {
    const { service } = createService();

    const profile = await service.ensurePublicProfile({
      uid: "user-1",
      displayName: null,
      email: "ada@example.com",
    });

    expect(profile.displayName).toBeNull();
  });

  it("rejects an invalid identity without writing", async () => {
    const { repository, service } = createService();
    const failure = service.ensurePublicProfile({
      uid: " ",
      displayName: null,
      email: "not-an-email",
    });

    await expect(failure).rejects.toBeInstanceOf(FriendValidationError);
    await expect(failure).rejects.toMatchObject({
      fieldErrors: { uid: "UID_REQUIRED", email: "EMAIL_INVALID" },
    });
    expect(repository.publicProfileCalls).toEqual([]);
  });

  it("propagates repository failures", async () => {
    const { repository, service } = createService();
    const failure = new Error("write failed");
    repository.failure = failure;

    await expect(
      service.ensurePublicProfile({
        uid: "user-1",
        displayName: "Ada",
        email: "ada@example.com",
      }),
    ).rejects.toBe(failure);
  });

  it("refreshes the friendship and group name snapshots", async () => {
    const { profileNames, repository, service } = createService();

    await service.ensurePublicProfile({
      uid: "user-1",
      displayName: "Ada",
      email: "ada@example.com",
    });

    expect(repository.syncedNames).toEqual([
      { uid: "user-1", displayName: "Ada" },
    ]);
    expect(profileNames.calls).toEqual([
      { uid: "user-1", displayName: "Ada" },
    ]);
  });

  it("still publishes the profile when a name sync fails", async () => {
    const { profileNames, repository, service } = createService();
    repository.syncFailure = new Error("friendship denied");
    profileNames.failure = new Error("group denied");

    await expect(
      service.ensurePublicProfile({
        uid: "user-1",
        displayName: "Ada",
        email: "ada@example.com",
      }),
    ).resolves.toMatchObject({ uid: "user-1", displayName: "Ada" });
  });
});

describe("FriendsService.getPublicProfiles", () => {
  it("resolves unique, trimmed uids in one batch", async () => {
    const { repository, service } = createService();
    repository.seedProfile("user-1", "Ada", "ada@example.com");
    repository.seedProfile("user-2", "Grace", "grace@example.com");

    const profiles = await service.getPublicProfiles([
      " user-1 ",
      "user-1",
      "user-2",
      "  ",
    ]);

    expect(repository.profileBatchCalls).toEqual([["user-1", "user-2"]]);
    expect(profiles.map((profile) => profile.uid)).toEqual(["user-1", "user-2"]);
  });

  it("reads nothing for an empty list", async () => {
    const { repository, service } = createService();

    await expect(service.getPublicProfiles([])).resolves.toEqual([]);
    expect(repository.profileBatchCalls).toEqual([]);
  });

  it("propagates repository failures", async () => {
    const { repository, service } = createService();
    const failure = new Error("read failed");
    repository.failure = failure;

    await expect(
      service.getPublicProfiles(["user-1"]),
    ).rejects.toBe(failure);
  });
});

describe("FriendsService.getPublicProfile", () => {
  it("returns the public profile of a trimmed uid", async () => {
    const { repository, service } = createService();
    repository.seedProfile("user-1", "Ada", "ada@example.com");

    await expect(service.getPublicProfile(" user-1 ")).resolves.toMatchObject({
      uid: "user-1",
      displayName: "Ada",
    });
  });

  it("returns null for a missing uid without a read", async () => {
    const { repository, service } = createService();

    await expect(service.getPublicProfile("user-2")).resolves.toBeNull();
    await expect(service.getPublicProfile("   ")).resolves.toBeNull();
    expect(repository.publicProfileReads).toEqual(["user-2"]);
  });

  it("propagates repository failures", async () => {
    const { repository, service } = createService();
    const failure = new Error("read failed");
    repository.failure = failure;

    await expect(service.getPublicProfile("user-1")).rejects.toBe(failure);
  });
});
