import { describe, expect, it } from "@jest/globals";

import { resolveNotificationTarget } from "../notification-targets";
import {
  buildPushAppNotification,
  parsePushNotificationData,
} from "../push-payload";

const data = {
  notificationId: " settlement-1:created:user-b ",
  type: "settlement-created",
  userId: "user-b",
  payload: {
    settlementId: "settlement-1",
    pairId: "a__b",
    friendUid: "actor-1",
    amountCents: 2550,
    currency: "EUR",
    isFull: false,
    canLinkWallet: true,
  },
};

function withoutKey(key: keyof typeof data): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...data };
  delete copy[key];
  return copy;
}

describe("parsePushNotificationData", () => {
  it("parses a valid push payload", () => {
    expect(parsePushNotificationData(data)).toEqual({
      notificationId: "settlement-1:created:user-b",
      type: "settlement-created",
      userId: "user-b",
      payload: data.payload,
    });
  });

  it("accepts a legacy push without the recipient uid", () => {
    const parsed = parsePushNotificationData(withoutKey("userId"));

    expect(parsed?.userId).toBeNull();
  });

  it("rejects a missing or malformed notification id", () => {
    expect(parsePushNotificationData({ ...data, notificationId: "" })).toBeNull();
    expect(
      parsePushNotificationData({ ...data, notificationId: "   " }),
    ).toBeNull();
    expect(parsePushNotificationData({ ...data, notificationId: 42 })).toBeNull();
    expect(parsePushNotificationData(withoutKey("notificationId"))).toBeNull();
  });

  it("rejects an unknown or missing type", () => {
    expect(parsePushNotificationData({ ...data, type: "other" })).toBeNull();
    expect(parsePushNotificationData({ ...data, type: 42 })).toBeNull();
    expect(parsePushNotificationData(withoutKey("type"))).toBeNull();
  });

  it("rejects a missing or non-object payload", () => {
    expect(parsePushNotificationData(withoutKey("payload"))).toBeNull();
    expect(parsePushNotificationData({ ...data, payload: null })).toBeNull();
    expect(parsePushNotificationData({ ...data, payload: [] })).toBeNull();
    expect(parsePushNotificationData({ ...data, payload: "text" })).toBeNull();
  });

  it("rejects data that is not an object", () => {
    expect(parsePushNotificationData(null)).toBeNull();
    expect(parsePushNotificationData(undefined)).toBeNull();
    expect(parsePushNotificationData("data")).toBeNull();
    expect(parsePushNotificationData([data])).toBeNull();
  });
});

describe("buildPushAppNotification", () => {
  it("builds the minimal notification without inbox state", () => {
    const parsed = parsePushNotificationData(data);
    expect(parsed).not.toBeNull();
    if (!parsed) return;

    expect(buildPushAppNotification(parsed)).toEqual({
      id: "settlement-1:created:user-b",
      dedupeKey: "settlement-1:created:user-b",
      userId: "user-b",
      type: "settlement-created",
      payload: data.payload,
      createdAt: "",
      seenAt: null,
      readAt: null,
    });
  });

  it("reuses the inbox target resolution for the tap navigation", () => {
    const parsed = parsePushNotificationData(data);
    expect(parsed).not.toBeNull();
    if (!parsed) return;

    expect(resolveNotificationTarget(buildPushAppNotification(parsed))).toEqual(
      {
        kind: "settlement",
        settlementId: "settlement-1",
        friendUid: "actor-1",
      },
    );
  });
});
