import { describe, expect, it } from "@jest/globals";

import type {
  Group,
  GroupMember,
} from "@/features/groups/types/group.types";

import type { AccountDeletionSuccessors } from "../../types/account-deletion.types";
import {
  areAllSuccessorsChosen,
  getEligibleSuccessors,
  getOwnedSharedGroups,
  hasChosenSuccessor,
  isOwnedSharedGroup,
} from "../account-deletion-successors";

const NOW = "2026-12-08T10:00:00.000Z";

function buildGroup(overrides: Partial<Group> = {}): Group {
  const ownerId = overrides.ownerId ?? "owner";

  return {
    id: `${ownerId}__group`,
    ownerId,
    createdBy: ownerId,
    memberIds: [ownerId, "member-a"],
    name: "Viaje",
    description: null,
    defaultCurrency: "EUR",
    joinCode: null,
    memberNames: {},
    simplifyDebts: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function buildMember(
  uid: string,
  role: GroupMember["role"] = "member",
): GroupMember {
  return {
    uid,
    displayName: uid,
    email: `${uid}@example.com`,
    role,
    deleted: false,
  };
}

describe("getOwnedSharedGroups", () => {
  it("keeps only the groups the user owns with more members", () => {
    const ownedShared = buildGroup({ id: "owned-shared" });
    const ownedSoleMember = buildGroup({
      id: "owned-sole",
      memberIds: ["owner"],
    });
    const foreignShared = buildGroup({
      id: "foreign-shared",
      ownerId: "other",
      memberIds: ["other", "owner"],
    });

    expect(
      getOwnedSharedGroups(
        [ownedShared, ownedSoleMember, foreignShared],
        "owner",
      ).map((group) => group.id),
    ).toEqual(["owned-shared"]);
  });

  it("treats a single-member owned group as deletable without a successor", () => {
    const group = buildGroup({ memberIds: ["owner"] });

    expect(isOwnedSharedGroup(group, "owner")).toBe(false);
    expect(isOwnedSharedGroup(group, "other")).toBe(false);
  });
});

describe("getEligibleSuccessors", () => {
  it("filters out the owner and keeps active members", () => {
    const members = [
      buildMember("owner", "owner"),
      buildMember("member-a"),
      buildMember("member-b"),
    ];

    expect(
      getEligibleSuccessors(members, "owner").map((member) => member.uid),
    ).toEqual(["member-a", "member-b"]);
  });

  it("never offers the owner even if its role is inconsistent", () => {
    const members = [buildMember("owner", "member"), buildMember("member-a")];

    expect(
      getEligibleSuccessors(members, "owner").map((member) => member.uid),
    ).toEqual(["member-a"]);
  });
});

describe("hasChosenSuccessor", () => {
  it("accepts a trimmed active member that is not the owner", () => {
    const group = buildGroup();

    expect(hasChosenSuccessor(group, { "owner__group": " member-a " })).toBe(
      true,
    );
  });

  it("rejects missing, blank, self and stale successors", () => {
    const group = buildGroup();
    const cases: AccountDeletionSuccessors[] = [
      {},
      { "owner__group": "   " },
      { "owner__group": "owner" },
      { "owner__group": "gone" },
    ];

    for (const successors of cases) {
      expect(hasChosenSuccessor(group, successors)).toBe(false);
    }
  });
});

describe("areAllSuccessorsChosen", () => {
  it("requires a valid successor for every owned group", () => {
    const first = buildGroup({ id: "first" });
    const second = buildGroup({ id: "second" });

    expect(
      areAllSuccessorsChosen([first, second], {
        first: "member-a",
        second: "member-a",
      }),
    ).toBe(true);
    expect(
      areAllSuccessorsChosen([first, second], { first: "member-a" }),
    ).toBe(false);
  });

  it("is true with no owned shared groups", () => {
    expect(areAllSuccessorsChosen([], {})).toBe(true);
  });
});
