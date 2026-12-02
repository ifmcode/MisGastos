import { beforeEach, describe, expect, it, jest } from "@jest/globals";

import { mockStore, setupStoreMocks } from "./device-tokens.store-mocks";
import { FakeDeviceTokensRepository } from "./device-tokens.fakes";
import { DeviceTokensService } from "../device-tokens.service";
import type { RegisterDeviceTokenInput } from "../device-tokens.service";

const now = "2026-11-20T10:00:00.000Z";
const token = "ExponentPushToken[abc]";

const input: RegisterDeviceTokenInput = {
  uid: "user-1",
  token,
  platform: "ios",
  locale: "es",
  now,
};

function createService(
  projectId: string | null = "project-1",
): { repository: FakeDeviceTokensRepository; service: DeviceTokensService } {
  const repository = new FakeDeviceTokensRepository();
  return { repository, service: new DeviceTokensService(repository, projectId) };
}

beforeEach(setupStoreMocks);

describe("DeviceTokensService.register", () => {
  it("writes the owner-scoped record and remembers the token", async () => {
    const { repository, service } = createService();

    const record = await service.register({ ...input, uid: " user-1 " });

    expect(record).toEqual({
      uid: "user-1",
      token,
      platform: "ios",
      locale: "es",
      createdAt: now,
      lastSeenAt: now,
      revokedAt: null,
    });
    expect(repository.registered).toEqual([record]);
    expect(mockStore.save).toHaveBeenCalledWith("user-1", token);
  });

  it("does not register a token without an Expo project id", async () => {
    const { repository, service } = createService(null);

    await expect(service.register(input)).resolves.toBeNull();

    expect(repository.registered).toEqual([]);
    expect(mockStore.save).not.toHaveBeenCalled();
  });

  it("reads the project id from the environment by default", async () => {
    const previous = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID = "project-2";

    try {
      const repository = new FakeDeviceTokensRepository();
      const service = new DeviceTokensService(repository);

      await expect(service.register(input)).resolves.not.toBeNull();
      expect(repository.registered).toHaveLength(1);
    } finally {
      if (previous === undefined) delete process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
      else process.env.EXPO_PUBLIC_EAS_PROJECT_ID = previous;
    }
  });

  it("rejects a missing uid", async () => {
    const { service } = createService();

    await expect(service.register({ ...input, uid: "  " })).rejects.toMatchObject(
      { code: "SIGN_IN_REQUIRED" },
    );
  });

  it("rejects a token that is not an Expo token", async () => {
    const { service } = createService();

    await expect(
      service.register({ ...input, token: "fcm-token" }),
    ).rejects.toMatchObject({ code: "INVALID_DEVICE_TOKEN" });
    await expect(service.register({ ...input, token: "" })).rejects.toMatchObject(
      { code: "INVALID_DEVICE_TOKEN" },
    );
  });

  it("rejects an unknown platform", async () => {
    const { service } = createService();

    await expect(
      service.register({
        ...input,
        platform: "web" as unknown as RegisterDeviceTokenInput["platform"],
      }),
    ).rejects.toMatchObject({ code: "INVALID_PLATFORM" });
  });

  it("rejects an unknown locale", async () => {
    const { service } = createService();

    await expect(
      service.register({
        ...input,
        locale: "fr" as unknown as RegisterDeviceTokenInput["locale"],
      }),
    ).rejects.toMatchObject({ code: "INVALID_LOCALE" });
  });

  it("rejects a missing timestamp", async () => {
    const { service } = createService();

    await expect(service.register({ ...input, now: " " })).rejects.toMatchObject(
      { code: "INVALID_TIMESTAMP" },
    );
    await expect(
      service.register({ ...input, now: 42 as unknown as string }),
    ).rejects.toMatchObject({ code: "INVALID_TIMESTAMP" });
  });
});

describe("DeviceTokensService.revoke", () => {
  it("delegates the revocation to the repository", async () => {
    const { repository, service } = createService();

    await service.revoke({ uid: " user-1 ", token: ` ${token} `, now });

    expect(repository.revoked).toEqual([{ uid: "user-1", token, at: now }]);
  });

  it("validates uid, token and timestamp", async () => {
    const { repository, service } = createService();

    await expect(
      service.revoke({ uid: "", token, now }),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
    await expect(
      service.revoke({ uid: "user-1", token: "nope", now }),
    ).rejects.toMatchObject({ code: "INVALID_DEVICE_TOKEN" });
    await expect(
      service.revoke({ uid: "user-1", token, now: "" }),
    ).rejects.toMatchObject({ code: "INVALID_TIMESTAMP" });
    expect(repository.revoked).toEqual([]);
  });
});

describe("DeviceTokensService.revokePushTokenOnLogout", () => {
  it("revokes the persisted token and keeps it for a later retry", async () => {
    const { repository, service } = createService();
    mockStore.read.mockResolvedValue(token);

    await expect(service.revokePushTokenOnLogout("user-1")).resolves.toBe(true);

    expect(repository.revoked).toHaveLength(1);
    expect(repository.revoked[0]).toMatchObject({ uid: "user-1", token });
    // A queued write can still fail after `signOut`; the copy lets the next
    // session retry instead of leaving the token active forever.
    expect(mockStore.clear).not.toHaveBeenCalled();
  });

  it("does nothing when the device has no persisted token", async () => {
    const { repository, service } = createService();
    mockStore.read.mockResolvedValue(null);

    await expect(service.revokePushTokenOnLogout("user-1")).resolves.toBe(false);

    expect(repository.revoked).toEqual([]);
    expect(mockStore.clear).not.toHaveBeenCalled();
  });

  it("does nothing without a uid", async () => {
    const { repository, service } = createService();

    await expect(service.revokePushTokenOnLogout("  ")).resolves.toBe(false);

    expect(mockStore.read).not.toHaveBeenCalled();
    expect(repository.revoked).toEqual([]);
  });

  it("swallows a failed revoke and keeps the persisted token", async () => {
    const { repository, service } = createService();
    repository.failure = new Error("offline");
    mockStore.read.mockResolvedValue(token);

    await expect(service.revokePushTokenOnLogout("user-1")).resolves.toBe(false);

    expect(mockStore.clear).not.toHaveBeenCalled();
  });

  it("swallows a broken storage read", async () => {
    const { service } = createService();
    mockStore.read.mockRejectedValue(new Error("storage"));

    await expect(service.revokePushTokenOnLogout("user-1")).resolves.toBe(false);
  });
});

describe("DeviceTokensService.purgePushToken", () => {
  it("revokes, deletes and clears the persisted token", async () => {
    const { repository, service } = createService();
    mockStore.read.mockResolvedValue(token);

    await expect(service.purgePushToken(" user-1 ")).resolves.toBe(true);

    expect(repository.revoked).toHaveLength(1);
    expect(repository.revoked[0]).toMatchObject({ uid: "user-1", token });
    expect(repository.deleted).toEqual([{ uid: "user-1", token }]);
    expect(mockStore.clear).toHaveBeenCalledWith("user-1");
  });

  it("does nothing when the device has no persisted token", async () => {
    const { repository, service } = createService();
    mockStore.read.mockResolvedValue(null);

    await expect(service.purgePushToken("user-1")).resolves.toBe(false);

    expect(repository.revoked).toEqual([]);
    expect(repository.deleted).toEqual([]);
    expect(mockStore.clear).not.toHaveBeenCalled();
  });

  it("does nothing without a uid", async () => {
    const { repository, service } = createService();

    await expect(service.purgePushToken("  ")).resolves.toBe(false);

    expect(mockStore.read).not.toHaveBeenCalled();
    expect(repository.deleted).toEqual([]);
  });

  it("returns false when the repository fails and keeps the local copy", async () => {
    const { repository, service } = createService();
    repository.failure = new Error("offline");
    mockStore.read.mockResolvedValue(token);

    await expect(service.purgePushToken("user-1")).resolves.toBe(false);

    expect(repository.deleted).toEqual([]);
    expect(mockStore.clear).not.toHaveBeenCalled();
  });

  it("returns false when the storage read throws", async () => {
    const { service } = createService();
    mockStore.read.mockRejectedValue(new Error("storage"));

    await expect(service.purgePushToken("user-1")).resolves.toBe(false);
  });
});
