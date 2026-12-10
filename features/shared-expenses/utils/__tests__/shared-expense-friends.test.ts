import { describe, expect, it } from "@jest/globals";

import type { Friend } from "@/features/friends/types/friend.types";

import { getSharedExpenseParticipantName } from "../shared-expense-friends";

const DELETED = "Cuenta eliminada";

function buildFriend(overrides: Partial<Friend> = {}): Friend {
  return {
    uid: "user-b",
    displayName: "Bea",
    email: "bea@example.com",
    balances: [],
    deleted: false,
    preservedName: null,
    since: "2026-11-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("getSharedExpenseParticipantName", () => {
  it("prefers the display name of an accepted friend", () => {
    expect(
      getSharedExpenseParticipantName(
        [buildFriend()],
        "user-b",
        "Amigo",
        DELETED,
      ),
    ).toBe("Bea");
  });

  it("falls back to the email when there is no display name", () => {
    expect(
      getSharedExpenseParticipantName(
        [buildFriend({ displayName: null })],
        "user-b",
        "Amigo",
        DELETED,
      ),
    ).toBe("bea@example.com");
  });

  it("uses the generic label for removed or unknown friends", () => {
    expect(
      getSharedExpenseParticipantName([], "user-b", "Amigo", DELETED),
    ).toBe("Amigo");
    expect(
      getSharedExpenseParticipantName(
        [buildFriend()],
        "user-z",
        "Amigo",
        DELETED,
      ),
    ).toBe("Amigo");
  });

  it("uses the deleted label for a retained friend without a public profile", () => {
    const deleted = buildFriend({ displayName: null, email: "", deleted: true });

    expect(
      getSharedExpenseParticipantName(
        [deleted],
        "user-b",
        "Amigo",
        DELETED,
      ),
    ).toBe(DELETED);
  });

  it("prefers the retained name of a deleted friend", () => {
    const deleted = buildFriend({
      displayName: null,
      email: "",
      deleted: true,
      preservedName: "Bea",
    });

    expect(
      getSharedExpenseParticipantName(
        [deleted],
        "user-b",
        "Amigo",
        DELETED,
      ),
    ).toBe("Bea");
  });
});
