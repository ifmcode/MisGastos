import { describe, expect, it } from "@jest/globals";

import {
  mapGroupCodeDocument,
  mapGroupDocument,
  mapGroupInvitationDocument,
  mapGroupJoinRequestDocument,
} from "../groups.mapper";

const GROUP_ID = "user-a__group-1";
const INVITATION_ID = `${GROUP_ID}__user-b`;

const groupData: Record<string, unknown> = {
  ownerId: "user-a",
  memberIds: ["user-a", "user-b"],
  name: "Viaje",
  description: "Finde",
  defaultCurrency: "EUR",
  joinCode: "ABCD2345",
  simplifyDebts: true,
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
};

const invitationData: Record<string, unknown> = {
  groupId: GROUP_ID,
  groupName: "Viaje",
  inviterId: "user-a",
  inviteeId: "user-b",
  pairId: "user-a__user-b",
  status: "pending",
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
};

describe("mapGroupDocument", () => {
  it("maps a valid group and trims its values", () => {
    expect(
      mapGroupDocument(` ${GROUP_ID} `, {
        ...groupData,
        ownerId: " user-a ",
        memberIds: ["user-a ", "user-b"],
        name: " Viaje ",
        description: " Finde ",
      }),
    ).toEqual({
      id: GROUP_ID,
      ownerId: "user-a",
      createdBy: "user-a",
      memberIds: ["user-a", "user-b"],
      name: "Viaje",
      description: "Finde",
      defaultCurrency: "EUR",
      joinCode: "ABCD2345",
      simplifyDebts: true,
      memberNames: {},
      createdAt: "2026-11-20T10:00:00.000Z",
      updatedAt: "2026-11-20T10:00:00.000Z",
    });
  });

  it("maps the retained name map and keeps legacy groups empty", () => {
    const names = mapGroupDocument(GROUP_ID, {
      ...groupData,
      memberNames: { "user-a": " Ana ", "user-b": 42, "": "Nadie" },
    })?.memberNames;

    expect(names).toEqual({ "user-a": "Ana" });
    expect(mapGroupDocument(GROUP_ID, groupData)?.memberNames).toEqual({});
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, memberNames: [] })?.memberNames,
    ).toEqual({});
  });

  it("caps the retained name map at 50 entries", () => {
    const memberNames: Record<string, string> = {};
    for (let index = 0; index < 60; index += 1) {
      memberNames[`user-${index}`] = `Nombre ${index}`;
    }

    const names = mapGroupDocument(GROUP_ID, {
      ...groupData,
      memberNames,
    })?.memberNames;

    expect(names && Object.keys(names)).toHaveLength(50);
  });

  it("keeps a legacy group without the simplify toggle simplifying", () => {
    const legacy = { ...groupData };
    delete legacy.simplifyDebts;

    expect(mapGroupDocument(GROUP_ID, legacy)?.simplifyDebts).toBe(true);
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, simplifyDebts: null })
        ?.simplifyDebts,
    ).toBe(true);
  });

  it("reads a stored false as the toggle off", () => {
    const group = mapGroupDocument(GROUP_ID, {
      ...groupData,
      simplifyDebts: false,
    });

    expect(group).not.toBeNull();
    expect(group?.simplifyDebts).toBe(false);
  });

  it("defaults a malformed toggle to true instead of dropping the group", () => {
    for (const malformed of ["false", 0, 1, {}]) {
      const group = mapGroupDocument(GROUP_ID, {
        ...groupData,
        simplifyDebts: malformed,
      });

      expect(group?.simplifyDebts).toBe(true);
    }
  });

  it("keeps an empty description as null", () => {
    const group = mapGroupDocument(GROUP_ID, {
      ...groupData,
      description: "   ",
    });

    expect(group?.description).toBeNull();
  });

  it("normalizes a stored join code", () => {
    const group = mapGroupDocument(GROUP_ID, {
      ...groupData,
      joinCode: "abcd-2345",
    });

    expect(group?.joinCode).toBe("ABCD2345");
  });

  it("maps a legacy group without a code to null", () => {
    const legacy = { ...groupData };
    delete legacy.joinCode;

    expect(mapGroupDocument(GROUP_ID, legacy)?.joinCode).toBeNull();
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, joinCode: null })?.joinCode,
    ).toBeNull();
  });

  it("keeps the group but drops an invalid join code", () => {
    const group = mapGroupDocument(GROUP_ID, {
      ...groupData,
      joinCode: "ABCD2340",
    });

    expect(group).not.toBeNull();
    expect(group?.joinCode).toBeNull();
  });

  it("drops a group whose id does not belong to the stored creator", () => {
    expect(mapGroupDocument("group-1", groupData)).toBeNull();
    expect(
      mapGroupDocument("user-b__group-1", { ...groupData, createdBy: "user-a" }),
    ).toBeNull();
    expect(mapGroupDocument("user-a_group-1", groupData)).toBeNull();
    expect(mapGroupDocument("user-a__", groupData)).toBeNull();
  });

  it("keeps a transferred group by validating the prefix against createdBy", () => {
    const transferred = {
      ...groupData,
      ownerId: "user-b",
      createdBy: "user-a",
      memberIds: ["user-b", "user-a"],
    };

    expect(mapGroupDocument(GROUP_ID, transferred)).toMatchObject({
      ownerId: "user-b",
      createdBy: "user-a",
      memberIds: ["user-b", "user-a"],
    });
  });

  it("drops a group whose prefix belongs to neither creator nor owner", () => {
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, createdBy: "user-b" }),
    ).toBeNull();
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, createdBy: "" }),
    ).toBeNull();
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, createdBy: 42 }),
    ).toBeNull();
  });

  it("reconstructs the original creator from the id prefix when createdBy is absent", () => {
    const legacy = { ...groupData };
    delete legacy.createdBy;

    expect(mapGroupDocument(GROUP_ID, legacy)?.createdBy).toBe("user-a");
    expect(
      mapGroupDocument(GROUP_ID, { ...groupData, createdBy: null })?.createdBy,
    ).toBe("user-a");

    // A legacy group transferred before it ever stored `createdBy` must survive:
    // the owner moved to user-b, but the id prefix still names the creator.
    const transferredLegacy = {
      ...legacy,
      ownerId: "user-b",
      memberIds: ["user-b", "user-a"],
    };
    expect(mapGroupDocument(GROUP_ID, transferredLegacy)).toMatchObject({
      ownerId: "user-b",
      createdBy: "user-a",
      memberIds: ["user-b", "user-a"],
    });
  });

  it("drops a document the rules would not accept", () => {
    const invalid: Array<Record<string, unknown>> = [
      { ...groupData, ownerId: "" },
      { ...groupData, memberIds: ["user-b", "user-a"] },
      { ...groupData, memberIds: ["user-a", "user-b", "user-b"] },
      { ...groupData, memberIds: [] },
      { ...groupData, memberIds: ["user-a", 42] },
      {
        ...groupData,
        memberIds: Array.from({ length: 21 }, (_, index) => `user-${index}`),
      },
      { ...groupData, defaultCurrency: "BTC" },
      { ...groupData, name: "" },
      { ...groupData, name: "a".repeat(61) },
      { ...groupData, description: "a".repeat(201) },
      { ...groupData, description: 42 },
      { ...groupData, createdAt: "" },
      { ...groupData, updatedAt: undefined },
    ];

    for (const data of invalid) {
      expect(mapGroupDocument(GROUP_ID, data)).toBeNull();
    }
    expect(mapGroupDocument("", groupData)).toBeNull();
  });
});

describe("mapGroupInvitationDocument", () => {
  it("maps a valid invitation", () => {
    const invitation = mapGroupInvitationDocument(
      INVITATION_ID,
      invitationData,
    );

    expect(invitation).toEqual({
      id: INVITATION_ID,
      groupId: GROUP_ID,
      groupName: "Viaje",
      inviterId: "user-a",
      inviteeId: "user-b",
      pairId: "user-a__user-b",
      status: "pending",
      createdAt: "2026-11-20T10:00:00.000Z",
      updatedAt: "2026-11-20T10:00:00.000Z",
    });
  });

  it("accepts an invitation opened by a transferred owner", () => {
    // After TICKET-068 the id prefix belongs to the immutable creator, so the
    // inviter may be a different uid; the document id still matches group+invitee.
    const invitation = mapGroupInvitationDocument(`${GROUP_ID}__user-c`, {
      ...invitationData,
      inviterId: "user-b",
      pairId: "user-b__user-c",
      inviteeId: "user-c",
    });

    expect(invitation).toMatchObject({
      id: `${GROUP_ID}__user-c`,
      inviterId: "user-b",
      inviteeId: "user-c",
      pairId: "user-b__user-c",
    });
  });

  it("drops a forged group, id, pair or status", () => {
    const forgedGroup = "user-b__group-1";
    const invalid: Array<[string, Record<string, unknown>]> = [
      [INVITATION_ID, { ...invitationData, groupId: forgedGroup }],
      [`${GROUP_ID}__user-x`, invitationData],
      [INVITATION_ID, { ...invitationData, inviterId: "" }],
      [INVITATION_ID, { ...invitationData, pairId: "user-a__user-c" }],
      [INVITATION_ID, { ...invitationData, pairId: "user-b__user-a" }],
      [INVITATION_ID, { ...invitationData, status: "expired" }],
      [INVITATION_ID, { ...invitationData, groupName: "" }],
      [INVITATION_ID, { ...invitationData, groupName: "a".repeat(61) }],
      [INVITATION_ID, { ...invitationData, updatedAt: "" }],
      ["", invitationData],
    ];

    for (const [id, data] of invalid) {
      expect(mapGroupInvitationDocument(id, data)).toBeNull();
    }
  });
});
