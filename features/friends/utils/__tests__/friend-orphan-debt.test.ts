import { describe, expect, it } from "@jest/globals";

import type { Friend } from "../../types/friend.types";
import {
  getFriendOrphanDebtLines,
  hasFriendOrphanDebt,
} from "../friend-orphan-debt";

function buildFriend(overrides: Partial<Friend> = {}): Friend {
  return {
    uid: "friend-1",
    displayName: "Ana",
    email: "ana@example.com",
    balances: [],
    deleted: false,
    preservedName: null,
    since: "2026-11-01T10:00:00.000Z",
    ...overrides,
  };
}

describe("getFriendOrphanDebtLines", () => {
  it("returns no lines while the public profile still exists", () => {
    const friend = buildFriend({
      balances: [{ currency: "EUR", netBalanceCents: 1250 }],
    });

    expect(getFriendOrphanDebtLines(friend)).toEqual([]);
    expect(hasFriendOrphanDebt(friend)).toBe(false);
  });

  it("returns one line per owed currency for a deleted profile", () => {
    const friend = buildFriend({
      displayName: null,
      email: "",
      balances: [
        { currency: "EUR", netBalanceCents: 1250 },
        { currency: "USD", netBalanceCents: -300 },
      ],
    });

    expect(getFriendOrphanDebtLines(friend)).toEqual([
      { currency: "EUR", amount: 12.5, direction: "friend-owes-viewer" },
      { currency: "USD", amount: 3, direction: "viewer-owes-friend" },
    ]);
  });

  it("never sums currencies into one line", () => {
    const lines = getFriendOrphanDebtLines(
      buildFriend({
        displayName: null,
        email: "",
        balances: [
          { currency: "EUR", netBalanceCents: 100 },
          { currency: "GBP", netBalanceCents: 200 },
        ],
      }),
    );

    expect(lines).toHaveLength(2);
    expect(lines.map((line) => line.currency)).toEqual(["EUR", "GBP"]);
  });

  it("drops a settled currency and keeps the other debt", () => {
    const lines = getFriendOrphanDebtLines(
      buildFriend({
        displayName: null,
        email: "",
        balances: [
          { currency: "EUR", netBalanceCents: 0 },
          { currency: "GBP", netBalanceCents: -450 },
        ],
      }),
    );

    expect(lines).toEqual([
      { currency: "GBP", amount: 4.5, direction: "viewer-owes-friend" },
    ]);
  });

  it("returns no lines for a deleted profile with no debt", () => {
    const friend = buildFriend({ displayName: null, email: "" });

    expect(getFriendOrphanDebtLines(friend)).toEqual([]);
    expect(hasFriendOrphanDebt(friend)).toBe(false);
  });
});
