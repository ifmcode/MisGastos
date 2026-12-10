import { describe, expect, it } from "@jest/globals";

import {
  getGroupMemberIds,
  getGroupMemberName,
} from "../group-expense-members";
import { buildMembers, VIEWER } from "./group-expense-ui.test-helpers";

const options = {
  viewerUid: VIEWER,
  viewerLabel: "Tú",
  fallback: "Miembro",
  deletedMember: "Cuenta eliminada",
};

describe("getGroupMemberName", () => {
  const members = buildMembers();

  it("labels the viewer instead of using the stored name", () => {
    expect(getGroupMemberName(members, VIEWER, options)).toBe("Tú");
  });

  it("uses the display name of another member", () => {
    expect(getGroupMemberName(members, "user-b", options)).toBe("Beto");
  });

  it("falls back to the email when the member has no display name", () => {
    expect(getGroupMemberName(members, "user-c", options)).toBe(
      "carla@example.com",
    );
  });

  it("uses the fallback for an unknown or blank uid", () => {
    expect(getGroupMemberName(members, "user-z", options)).toBe("Miembro");
    expect(getGroupMemberName(members, "   ", options)).toBe("Miembro");
    expect(getGroupMemberName([], "user-b", options)).toBe("Miembro");
    expect(
      getGroupMemberName(members, null as unknown as string, options),
    ).toBe("Miembro");
  });

  it("falls back when the stored name and email are blank", () => {
    expect(
      getGroupMemberName(
        [{
          uid: "user-z",
          displayName: "  ",
          email: " ",
          role: "member",
          deleted: false,
        }],
        "user-z",
        options,
      ),
    ).toBe("Miembro");
  });

  it("uses the deleted label for a deleted account, even with a stale name", () => {
    const deleted = {
      uid: "user-d",
      displayName: "Nombre antiguo",
      email: "viejo@example.com",
      role: "member" as const,
      deleted: true,
    };

    expect(getGroupMemberName([deleted], "user-d", options)).toBe(
      "Cuenta eliminada",
    );
    expect(getGroupMemberName([deleted], VIEWER, options)).toBe("Tú");
  });

  it("prefers the retained name of a deleted current member", () => {
    const deleted = {
      uid: "user-d",
      displayName: "Nombre antiguo",
      email: "viejo@example.com",
      role: "member" as const,
      deleted: true,
    };
    const withPreserved = {
      ...options,
      preservedNames: { "user-d": " Marta " },
    };

    expect(getGroupMemberName([deleted], "user-d", withPreserved)).toBe(
      "Marta",
    );
  });

  it("resolves a former member from the retained name map", () => {
    const withPreserved = {
      ...options,
      preservedNames: { "ex-member": "Marta" },
    };

    expect(getGroupMemberName(members, "ex-member", withPreserved)).toBe(
      "Marta",
    );
    expect(
      getGroupMemberName(members, "ex-member", { ...options, preservedNames: {} }),
    ).toBe("Miembro");
  });
});

describe("getGroupMemberIds", () => {
  it("keeps the document order, trimmed and unique", () => {
    expect(
      getGroupMemberIds([
        {
          uid: " user-a ",
          displayName: null,
          email: "",
          role: "owner",
          deleted: false,
        },
        {
          uid: "user-b",
          displayName: null,
          email: "",
          role: "member",
          deleted: false,
        },
        {
          uid: "user-a",
          displayName: null,
          email: "",
          role: "member",
          deleted: false,
        },
        {
          uid: "  ",
          displayName: null,
          email: "",
          role: "member",
          deleted: false,
        },
      ]),
    ).toEqual(["user-a", "user-b"]);
  });
});
