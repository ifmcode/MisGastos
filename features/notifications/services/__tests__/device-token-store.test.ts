import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  clearRegisteredDeviceToken,
  DEVICE_TOKEN_KEY_PREFIX,
  deviceTokenStorageKey,
  readRegisteredDeviceToken,
  saveRegisteredDeviceToken,
} from "../device-token-store";

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

const mockGetItem = AsyncStorage.getItem as jest.MockedFunction<
  typeof AsyncStorage.getItem
>;
const mockSetItem = AsyncStorage.setItem as jest.MockedFunction<
  typeof AsyncStorage.setItem
>;
const mockRemoveItem = AsyncStorage.removeItem as jest.MockedFunction<
  typeof AsyncStorage.removeItem
>;

beforeEach(() => {
  jest.resetAllMocks();
});

describe("deviceTokenStorageKey", () => {
  it("namespaces the token by owner", () => {
    expect(deviceTokenStorageKey("user-1")).toBe(
      `${DEVICE_TOKEN_KEY_PREFIX}user-1`,
    );
  });
});

describe("saveRegisteredDeviceToken", () => {
  it("persists the token under the owner key", async () => {
    mockSetItem.mockResolvedValue(undefined);

    await saveRegisteredDeviceToken("user-1", "ExponentPushToken[abc]");

    expect(mockSetItem).toHaveBeenCalledWith(
      "misgastos.push.deviceToken.user-1",
      "ExponentPushToken[abc]",
    );
  });

  it("swallows a storage failure", async () => {
    mockSetItem.mockRejectedValue(new Error("quota"));

    await expect(
      saveRegisteredDeviceToken("user-1", "ExponentPushToken[abc]"),
    ).resolves.toBeUndefined();
  });
});

describe("readRegisteredDeviceToken", () => {
  it("returns the stored token", async () => {
    mockGetItem.mockResolvedValue("ExponentPushToken[abc]");

    await expect(readRegisteredDeviceToken("user-1")).resolves.toBe(
      "ExponentPushToken[abc]",
    );
  });

  it("returns null for a missing or blank value", async () => {
    mockGetItem.mockResolvedValueOnce(null);
    await expect(readRegisteredDeviceToken("user-1")).resolves.toBeNull();

    mockGetItem.mockResolvedValueOnce("   ");
    await expect(readRegisteredDeviceToken("user-1")).resolves.toBeNull();
  });

  it("returns null when the storage read fails", async () => {
    mockGetItem.mockRejectedValue(new Error("broken"));

    await expect(readRegisteredDeviceToken("user-1")).resolves.toBeNull();
  });
});

describe("clearRegisteredDeviceToken", () => {
  it("removes the owner key", async () => {
    mockRemoveItem.mockResolvedValue(undefined);

    await clearRegisteredDeviceToken("user-1");

    expect(mockRemoveItem).toHaveBeenCalledWith(
      "misgastos.push.deviceToken.user-1",
    );
  });

  it("swallows a storage failure", async () => {
    mockRemoveItem.mockRejectedValue(new Error("broken"));

    await expect(clearRegisteredDeviceToken("user-1")).resolves.toBeUndefined();
  });
});
