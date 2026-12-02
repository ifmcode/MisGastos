import { describe, expect, it, jest } from "@jest/globals";

jest.mock("../../repositories/device-tokens.operations", () => ({
  DEVICE_TOKENS_COLLECTION: "deviceTokens",
  registerDeviceTokenOperation: jest.fn(async () => undefined),
  revokeDeviceTokenOperation: jest.fn(async () => undefined),
  deleteDeviceTokenOperation: jest.fn(async () => undefined),
}));

import {
  deleteDeviceTokenOperation,
  registerDeviceTokenOperation,
  revokeDeviceTokenOperation,
} from "../../repositories/device-tokens.operations";
import { FirebaseDeviceTokensRepository } from "../../repositories/firebase-device-tokens.repository";
import type { DeviceTokenRecord } from "../../types/device-token.types";

const record: DeviceTokenRecord = {
  uid: "user-1",
  token: "ExponentPushToken[abc]",
  platform: "ios",
  locale: "es",
  createdAt: "2026-11-20T10:00:00.000Z",
  lastSeenAt: "2026-11-20T10:00:00.000Z",
  revokedAt: null,
};

describe("FirebaseDeviceTokensRepository", () => {
  const repository = new FirebaseDeviceTokensRepository();

  it("delegates the registration to the Firestore operation", async () => {
    await repository.registerDeviceToken(record);

    expect(registerDeviceTokenOperation).toHaveBeenCalledWith(record);
  });

  it("delegates the revocation to the Firestore operation", async () => {
    await repository.revokeDeviceToken(
      "user-1",
      "ExponentPushToken[abc]",
      "2026-11-22T09:00:00.000Z",
    );

    expect(revokeDeviceTokenOperation).toHaveBeenCalledWith(
      "user-1",
      "ExponentPushToken[abc]",
      "2026-11-22T09:00:00.000Z",
    );
  });

  it("delegates the account-purge delete to the Firestore operation", async () => {
    await repository.deleteDeviceToken("user-1", "ExponentPushToken[abc]");

    expect(deleteDeviceTokenOperation).toHaveBeenCalledWith(
      "user-1",
      "ExponentPushToken[abc]",
    );
  });
});
