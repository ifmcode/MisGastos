import { beforeEach, describe, expect, it } from "@jest/globals";

// Imported first so the Firestore mocks are registered before the module under test.
import {
  mockDeleteDoc,
  mockDoc,
  mockSetDoc,
  mockUpdateDoc,
  setupDeviceTokenMocks,
} from "./device-tokens.test-helpers";
import type { DeviceTokenRecord } from "../../types/device-token.types";
import {
  DEVICE_TOKENS_COLLECTION,
  deleteDeviceTokenOperation,
  registerDeviceTokenOperation,
  revokeDeviceTokenOperation,
} from "../device-tokens.operations";

const record: DeviceTokenRecord = {
  uid: "user-1",
  token: "ExponentPushToken[abc]",
  platform: "android",
  locale: "es",
  createdAt: "2026-11-20T10:00:00.000Z",
  lastSeenAt: "2026-11-20T10:00:00.000Z",
  revokedAt: null,
};

const tokenId = "user-1__ExponentPushToken[abc]";

beforeEach(setupDeviceTokenMocks);

describe("registerDeviceTokenOperation", () => {
  it("creates the owner-scoped document", async () => {
    await registerDeviceTokenOperation(record);

    expect(mockDoc).toHaveBeenCalledWith(
      {},
      DEVICE_TOKENS_COLLECTION,
      tokenId,
    );
    expect(mockSetDoc).toHaveBeenCalledWith(
      expect.objectContaining({ id: tokenId }),
      {
        uid: "user-1",
        token: "ExponentPushToken[abc]",
        platform: "android",
        locale: "es",
        createdAt: "2026-11-20T10:00:00.000Z",
        lastSeenAt: "2026-11-20T10:00:00.000Z",
        revokedAt: null,
      },
    );
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("falls back to a heartbeat update when the create is rejected", async () => {
    mockSetDoc.mockRejectedValue(
      Object.assign(new Error("permission-denied"), {
        code: "permission-denied",
      }),
    );

    await registerDeviceTokenOperation({ ...record, locale: "en" });

    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ id: tokenId }),
      { locale: "en", lastSeenAt: "2026-11-20T10:00:00.000Z", revokedAt: null },
    );
  });

  it("propagates a non-permission failure without a second write", async () => {
    const offline = Object.assign(new Error("offline"), {
      code: "unavailable",
    });
    mockSetDoc.mockRejectedValue(offline);

    await expect(registerDeviceTokenOperation(record)).rejects.toBe(offline);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("propagates the update failure after a rejected create", async () => {
    mockSetDoc.mockRejectedValue(
      Object.assign(new Error("permission-denied"), {
        code: "permission-denied",
      }),
    );
    mockUpdateDoc.mockRejectedValue(new Error("offline"));

    await expect(registerDeviceTokenOperation(record)).rejects.toThrow(
      "offline",
    );
  });
});

describe("revokeDeviceTokenOperation", () => {
  it("stamps revokedAt and lastSeenAt", async () => {
    await revokeDeviceTokenOperation(
      "user-1",
      "ExponentPushToken[abc]",
      "2026-11-22T09:00:00.000Z",
    );

    expect(mockDoc).toHaveBeenCalledWith(
      {},
      DEVICE_TOKENS_COLLECTION,
      tokenId,
    );
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ id: tokenId }),
      {
        revokedAt: "2026-11-22T09:00:00.000Z",
        lastSeenAt: "2026-11-22T09:00:00.000Z",
      },
    );
  });

  it("ignores a token document that no longer exists", async () => {
    mockUpdateDoc.mockRejectedValue(
      Object.assign(new Error("not-found"), { code: "not-found" }),
    );

    await expect(
      revokeDeviceTokenOperation("user-1", "ExponentPushToken[abc]", "now"),
    ).resolves.toBeUndefined();
  });

  it("propagates any other error", async () => {
    mockUpdateDoc.mockRejectedValue(
      Object.assign(new Error("offline"), { code: "unavailable" }),
    );

    await expect(
      revokeDeviceTokenOperation("user-1", "ExponentPushToken[abc]", "now"),
    ).rejects.toThrow("offline");
  });
});

describe("deleteDeviceTokenOperation", () => {
  it("deletes the owner-scoped document", async () => {
    await deleteDeviceTokenOperation("user-1", "ExponentPushToken[abc]");

    expect(mockDoc).toHaveBeenCalledWith(
      {},
      DEVICE_TOKENS_COLLECTION,
      tokenId,
    );
    expect(mockDeleteDoc).toHaveBeenCalledWith(
      expect.objectContaining({ id: tokenId }),
    );
  });

  it("treats a missing document as already purged", async () => {
    mockDeleteDoc.mockRejectedValue(
      Object.assign(new Error("not-found"), { code: "not-found" }),
    );

    await expect(
      deleteDeviceTokenOperation("user-1", "ExponentPushToken[abc]"),
    ).resolves.toBeUndefined();
  });

  it("propagates any other error", async () => {
    mockDeleteDoc.mockRejectedValue(
      Object.assign(new Error("offline"), { code: "unavailable" }),
    );

    await expect(
      deleteDeviceTokenOperation("user-1", "ExponentPushToken[abc]"),
    ).rejects.toThrow("offline");
  });
});
