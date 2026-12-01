import { describe, expect, it } from "@jest/globals";

import type { DeviceTokenRecord } from "../../types/device-token.types";
import {
  buildDeviceTokenId,
  isDeviceTokenLocale,
  isDeviceTokenPlatform,
  isDeviceTokenToken,
  isDeviceTokenUid,
  isExpoPushToken,
  normalizeDeviceTokenUid,
  normalizeExpoProjectId,
  normalizePushToken,
  resolveExpoProjectId,
  toDeviceTokenCreateData,
  toDeviceTokenUpdateData,
} from "../device-token";

const record: DeviceTokenRecord = {
  uid: "user-1",
  token: "ExponentPushToken[abc]",
  platform: "ios",
  locale: "es",
  createdAt: "2026-11-20T10:00:00.000Z",
  lastSeenAt: "2026-11-21T08:00:00.000Z",
  revokedAt: null,
};

/** `process.env.X = undefined` writes the string "undefined"; delete instead. */
function restoreProjectIdEnv(previous: string | undefined): void {
  if (previous === undefined) {
    delete process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    return;
  }

  process.env.EXPO_PUBLIC_EAS_PROJECT_ID = previous;
}

describe("buildDeviceTokenId", () => {
  it("namespaces the token with the owner uid", () => {
    expect(buildDeviceTokenId("user-1", "ExponentPushToken[abc]")).toBe(
      "user-1__ExponentPushToken[abc]",
    );
  });

  it("trims both halves and never produces the same id for two owners", () => {
    expect(buildDeviceTokenId(" user-1 ", " ExponentPushToken[abc] ")).toBe(
      "user-1__ExponentPushToken[abc]",
    );
    expect(buildDeviceTokenId("user-1", "ExponentPushToken[abc]")).not.toBe(
      buildDeviceTokenId("user-2", "ExponentPushToken[abc]"),
    );
  });
});

describe("isExpoPushToken", () => {
  it("accepts both Expo prefixes", () => {
    expect(isExpoPushToken("ExponentPushToken[abc]")).toBe(true);
    expect(isExpoPushToken("ExpoPushToken[abc]")).toBe(true);
    expect(isExpoPushToken("  ExponentPushToken[abc]  ")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isExpoPushToken("fcm-token")).toBe(false);
    expect(isExpoPushToken("ExponentPushToken[]")).toBe(false);
    expect(isExpoPushToken("ExponentPushToken[ab c]")).toBe(false);
    expect(isExpoPushToken(42)).toBe(false);
    expect(isExpoPushToken(null)).toBe(false);
  });
});

describe("normalizers", () => {
  it("trims the uid and returns null when it is blank", () => {
    expect(normalizeDeviceTokenUid(" user-1 ")).toBe("user-1");
    expect(normalizeDeviceTokenUid("   ")).toBeNull();
    expect(normalizeDeviceTokenUid(undefined)).toBeNull();
  });

  it("trims the push token and returns null when it is blank", () => {
    expect(normalizePushToken(" ExpoPushToken[abc] ")).toBe(
      "ExpoPushToken[abc]",
    );
    expect(normalizePushToken("")).toBeNull();
    expect(normalizePushToken(7)).toBeNull();
  });

  it("normalizes the Expo project id", () => {
    expect(normalizeExpoProjectId(" 1234-abcd ")).toBe("1234-abcd");
    expect(normalizeExpoProjectId("   ")).toBeNull();
    expect(normalizeExpoProjectId(null)).toBeNull();
  });

  it("reads the project id from the public Expo env", () => {
    const previous = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID = " project-1 ";

    try {
      expect(resolveExpoProjectId()).toBe("project-1");
    } finally {
      restoreProjectIdEnv(previous);
    }

    delete process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    expect(resolveExpoProjectId()).toBeNull();
    restoreProjectIdEnv(previous);
  });
});

describe("guards", () => {
  it("recognizes platforms and locales", () => {
    expect(isDeviceTokenPlatform("ios")).toBe(true);
    expect(isDeviceTokenPlatform("android")).toBe(true);
    expect(isDeviceTokenPlatform("web")).toBe(false);
    expect(isDeviceTokenPlatform(undefined)).toBe(false);

    expect(isDeviceTokenLocale("es")).toBe(true);
    expect(isDeviceTokenLocale("en")).toBe(true);
    expect(isDeviceTokenLocale("fr")).toBe(false);
    expect(isDeviceTokenLocale(null)).toBe(false);
  });

  it("guards the uid and the token value", () => {
    expect(isDeviceTokenUid("user-1")).toBe(true);
    expect(isDeviceTokenUid("  ")).toBe(false);
    expect(isDeviceTokenUid(42)).toBe(false);

    expect(isDeviceTokenToken("ExponentPushToken[abc]")).toBe(true);
    expect(isDeviceTokenToken("")).toBe(false);
    expect(isDeviceTokenToken(undefined)).toBe(false);
  });
});

describe("document shapes", () => {
  it("writes the full create shape with a null revoke stamp", () => {
    expect(toDeviceTokenCreateData({ ...record, revokedAt: null })).toEqual({
      uid: "user-1",
      token: "ExponentPushToken[abc]",
      platform: "ios",
      locale: "es",
      createdAt: "2026-11-20T10:00:00.000Z",
      lastSeenAt: "2026-11-21T08:00:00.000Z",
      revokedAt: null,
    });
  });

  it("limits an update to the heartbeat, the locale and the revoke stamp", () => {
    expect(
      toDeviceTokenUpdateData({
        ...record,
        locale: "en",
        revokedAt: "2026-11-22T09:00:00.000Z",
      }),
    ).toEqual({
      locale: "en",
      lastSeenAt: "2026-11-21T08:00:00.000Z",
      revokedAt: null,
    });
  });
});
