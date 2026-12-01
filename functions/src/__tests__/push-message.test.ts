import { describe, expect, it } from "@jest/globals";

import {
  buildExpoPushMessage,
  selectActiveTokens,
} from "../push-message";
import { selectPushPayload } from "../push-payload";

function tokenDocument(data: unknown): { data: () => unknown } {
  return { data: () => data };
}

describe("selectActiveTokens", () => {
  it("keeps active Expo tokens and their locale", () => {
    const tokens = selectActiveTokens([
      tokenDocument({
        token: "ExponentPushToken[abc]",
        locale: "es",
        revokedAt: null,
      }),
      tokenDocument({
        token: "ExpoPushToken[def]",
        locale: "en",
        revokedAt: null,
      }),
    ]);

    expect(tokens).toEqual([
      { token: "ExponentPushToken[abc]", locale: "es" },
      { token: "ExpoPushToken[def]", locale: "en" },
    ]);
  });

  it("drops revoked and malformed documents", () => {
    const tokens = selectActiveTokens([
      tokenDocument({
        token: "ExponentPushToken[revoked]",
        locale: "es",
        revokedAt: "2026-11-20T10:00:00.000Z",
      }),
      tokenDocument({
        token: "not-a-token",
        locale: "es",
        revokedAt: null,
      }),
      tokenDocument(null),
      tokenDocument({ token: 42, revokedAt: null }),
      tokenDocument(["ExponentPushToken[array]"]),
    ]);

    expect(tokens).toEqual([]);
  });

  it("defaults an unknown locale to Spanish and trims the token", () => {
    const tokens = selectActiveTokens([
      tokenDocument({
        token: "  ExponentPushToken[abc]  ",
        locale: "fr",
        revokedAt: null,
      }),
    ]);

    expect(tokens).toEqual([{ token: "ExponentPushToken[abc]", locale: "es" }]);
  });

  it("collapses a duplicated token", () => {
    const tokens = selectActiveTokens([
      tokenDocument({
        token: "ExponentPushToken[dup]",
        locale: "es",
        revokedAt: null,
      }),
      tokenDocument({
        token: "ExponentPushToken[dup]",
        locale: "en",
        revokedAt: null,
      }),
    ]);

    expect(tokens).toHaveLength(1);
  });
});

describe("buildExpoPushMessage", () => {
  it("builds a localized Expo message with the inbox payload", () => {
    const message = buildExpoPushMessage({
      token: "ExponentPushToken[abc]",
      locale: "en",
      notificationId: "settlement-1:created:user-b",
      type: "settlement-created",
      recipientUid: "user-b",
      payload: {
        settlementId: "settlement-1",
        pairId: "a__b",
        friendUid: "actor-1",
        amountCents: 2550,
        currency: "EUR",
        isFull: false,
        canLinkWallet: true,
      },
    });

    expect(message.to).toBe("ExponentPushToken[abc]");
    expect(message.title).toBe("MisGastos");
    expect(message.body).toContain("25.50");
    expect(message.sound).toBe("default");
    expect(message.priority).toBe("high");
    expect(message.channelId).toBe("default");
    expect(message.data).toEqual({
      notificationId: "settlement-1:created:user-b",
      type: "settlement-created",
      userId: "user-b",
      payload: {
        settlementId: "settlement-1",
        friendUid: "actor-1",
        amountCents: 2550,
        currency: "EUR",
        isFull: false,
        canLinkWallet: true,
      },
    });
  });

  it("keeps names, concept and notes out of the push data", () => {
    const message = buildExpoPushMessage({
      token: "ExponentPushToken[abc]",
      locale: "es",
      notificationId: "group-settlement:1",
      type: "group-settlement",
      recipientUid: "user-b",
      payload: {
        settlementId: "settlement-1",
        groupId: "group-1",
        groupName: "Viaje a Roma",
        friendUid: "actor-1",
        amountCents: 2550,
        currency: "EUR",
        description: "Cena",
        note: "privado",
        nested: { secret: true },
      },
    });

    expect(message.data.payload).toEqual({
      settlementId: "settlement-1",
      groupId: "group-1",
      friendUid: "actor-1",
      amountCents: 2550,
      currency: "EUR",
    });
    expect(JSON.stringify(message.data)).not.toContain("Viaje a Roma");
    expect(JSON.stringify(message.data)).not.toContain("Cena");
  });

  it("selects only whitelisted primitive payload fields", () => {
    expect(
      selectPushPayload({
        settlementId: "settlement-1",
        expenseId: 42,
        groupName: "Grupo",
        note: "privado",
        isFull: true,
        array: ["a"],
      }),
    ).toEqual({ settlementId: "settlement-1", isFull: true });
  });

  it("builds an amount-less message in Spanish", () => {
    const message = buildExpoPushMessage({
      token: "ExpoPushToken[abc]",
      locale: "es",
      notificationId: "group-join-accepted:1",
      type: "group-join-accepted",
      recipientUid: "user-b",
      payload: { requestId: "r1", groupId: "g1", friendUid: "owner-1" },
    });

    expect(message.body).toBe(
      "Tu solicitud para unirte a un grupo fue aceptada.",
    );
  });
});
