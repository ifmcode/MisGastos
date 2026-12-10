import { describe, expect, it } from "@jest/globals";

import {
  getFriendDisplayLabel,
  getFriendDisplayName,
  getFriendRelationNoteKey,
  isMissingFriendProfile,
} from "../friend-display";

describe("getFriendDisplayName", () => {
  it("prefers the trimmed display name", () => {
    expect(
      getFriendDisplayName({
        uid: "user-a",
        displayName: "  Ana ",
        email: "ana@example.com",
      }),
    ).toBe("Ana");
  });

  it("falls back to the email when the display name is missing or blank", () => {
    expect(
      getFriendDisplayName({
        uid: "user-a",
        displayName: null,
        email: " ana@example.com ",
      }),
    ).toBe("ana@example.com");
    expect(
      getFriendDisplayName({
        uid: "user-a",
        displayName: "   ",
        email: "ana@example.com",
      }),
    ).toBe("ana@example.com");
  });

  it("never falls back to the uid when there is no public profile", () => {
    expect(
      getFriendDisplayName({ uid: "user-a", displayName: null, email: "" }),
    ).toBe("");
    expect(
      getFriendDisplayName({ uid: "user-a", displayName: "  ", email: " " }),
    ).toBe("");
  });
});

describe("getFriendDisplayLabel", () => {
  it("returns the deleted label when the public profile is missing", () => {
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: null, email: "" },
        "Cuenta eliminada",
      ),
    ).toBe("Cuenta eliminada");
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: "  ", email: " " },
        "Cuenta eliminada",
      ),
    ).toBe("Cuenta eliminada");
  });

  it("prefers the preserved name of a deleted account", () => {
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: null, email: "" },
        "Cuenta eliminada",
        "  Ana  ",
      ),
    ).toBe("Ana");
  });

  it("falls back to the deleted label when the preserved name is blank", () => {
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: null, email: "" },
        "Cuenta eliminada",
        "   ",
      ),
    ).toBe("Cuenta eliminada");
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: null, email: "" },
        "Cuenta eliminada",
        null,
      ),
    ).toBe("Cuenta eliminada");
  });

  it("returns the normal name when the profile exists", () => {
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: "Ana", email: "ana@example.com" },
        "Cuenta eliminada",
      ),
    ).toBe("Ana");
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: null, email: "ana@example.com" },
        "Cuenta eliminada",
      ),
    ).toBe("ana@example.com");
  });

  it("ignores the preserved name while the profile is live", () => {
    expect(
      getFriendDisplayLabel(
        { uid: "user-a", displayName: "Ana", email: "ana@example.com" },
        "Cuenta eliminada",
        "Nombre antiguo",
      ),
    ).toBe("Ana");
  });
});

describe("isMissingFriendProfile", () => {
  it("detects a deleted public profile without losing a real unnamed profile", () => {
    expect(
      isMissingFriendProfile({ displayName: null, email: "" }),
    ).toBe(true);
    expect(
      isMissingFriendProfile({ displayName: "  ", email: " " }),
    ).toBe(true);
    expect(
      isMissingFriendProfile({
        displayName: null,
        email: "ana@example.com",
      }),
    ).toBe(false);
    expect(
      isMissingFriendProfile({ displayName: "Ana", email: "" }),
    ).toBe(false);
  });
});

describe("getFriendRelationNoteKey", () => {
  it("maps every non-actionable relation to its copy key", () => {
    expect(getFriendRelationNoteKey("outgoing")).toBe("search.relationOutgoing");
    expect(getFriendRelationNoteKey("incoming")).toBe("search.relationIncoming");
    expect(getFriendRelationNoteKey("friend")).toBe("search.relationFriend");
    expect(getFriendRelationNoteKey("self")).toBe("search.relationSelf");
  });
});
