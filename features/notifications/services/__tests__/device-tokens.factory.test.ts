import { beforeEach, describe, expect, it, jest } from "@jest/globals";

import { mockStore, setupStoreMocks } from "./device-tokens.store-mocks";

const mockRevoked: Array<{ uid: string; token: string; at: string }> = [];

jest.mock("../../repositories/firebase-device-tokens.repository", () => ({
  FirebaseDeviceTokensRepository: jest.fn(() => ({
    registerDeviceToken: async () => undefined,
    revokeDeviceToken: async (uid: string, token: string, at: string) => {
      mockRevoked.push({ uid, token, at });
    },
  })),
}));

import {
  getDeviceTokensService,
  revokeDeviceTokenOnLogout,
} from "../device-tokens.factory";

beforeEach(() => {
  setupStoreMocks();
  mockRevoked.length = 0;
});

describe("device-token factory", () => {
  it("reuses one service instance", () => {
    const service = getDeviceTokensService();

    expect(getDeviceTokensService()).toBe(service);
  });

  it("revokes the persisted token on logout", async () => {
    mockStore.read.mockResolvedValue("ExponentPushToken[abc]");

    await revokeDeviceTokenOnLogout("user-1");

    expect(mockRevoked).toEqual([
      {
        uid: "user-1",
        token: "ExponentPushToken[abc]",
        at: expect.any(String) as unknown as string,
      },
    ]);
  });

  it("never throws when the device has no token", async () => {
    await expect(revokeDeviceTokenOnLogout("user-1")).resolves.toBeUndefined();
    expect(mockRevoked).toEqual([]);
  });

  it("never throws when the session has no uid", async () => {
    await expect(revokeDeviceTokenOnLogout("")).resolves.toBeUndefined();
    expect(mockStore.read).not.toHaveBeenCalled();
  });
});
