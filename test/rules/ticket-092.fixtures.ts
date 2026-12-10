import type { RulesTestContext } from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";

import { CREATED_AT, friendship, group, publicProfile } from "./ticket-087.fixtures";

type RulesFirestore = ReturnType<RulesTestContext["firestore"]>;

export const FRIENDSHIP_ID = "u1__u2";
export const GROUP_OWN_NAME = "u1__names";
export const GROUP_JOIN = "u1__join";
export const GROUP_JOIN_REQUEST = "u1__join-request";
export const GROUP_CREATE = "u1__created";

/** Friendship with both retained names, the shape the accept transaction writes. */
export function friendshipDocument(): Record<string, unknown> {
  return {
    ...friendship("u1", "u2"),
    requesterName: "Uno",
    recipientName: "Dos",
    updatedAt: CREATED_AT,
  };
}

/** Group with one retained name; the owner is always `u1`. */
export function groupDocument(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    ...group("u1", ["u1", "u2"]),
    memberNames: { u1: "Uno" },
    ...overrides,
  };
}

function nameMap(size: number): Record<string, string> {
  const names: Record<string, string> = { u1: "Uno" };

  for (let index = 0; index < size - 1; index += 1) {
    names[`former-${index}`] = `Nombre ${index}`;
  }

  return names;
}

/** `u1` owner, `u2` member, one pending invitation and one join request. */
export async function seedRetainedNameFixtures(db: RulesFirestore): Promise<void> {
  await Promise.all([
    setDoc(doc(db, "publicProfiles/u1"), publicProfile("u1")),
    setDoc(doc(db, "publicProfiles/u2"), publicProfile("u2")),
    setDoc(doc(db, "publicProfiles/u3"), publicProfile("u3")),
    setDoc(doc(db, "publicProfiles/u5"), {
      ...publicProfile("u5"),
      displayName: null,
    }),
    setDoc(doc(db, `friendships/${FRIENDSHIP_ID}`), friendshipDocument()),
    setDoc(
      doc(db, "friendRequests/u1__u3"),
      {
        requesterId: "u1",
        recipientId: "u3",
        participantIds: ["u1", "u3"],
        status: "pending",
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ),
    setDoc(
      doc(db, "friendRequests/u1__u4"),
      {
        requesterId: "u1",
        recipientId: "u4",
        participantIds: ["u1", "u4"],
        status: "pending",
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ),
    setDoc(
      doc(db, "friendRequests/u1__u5"),
      {
        requesterId: "u1",
        recipientId: "u5",
        participantIds: ["u1", "u5"],
        status: "pending",
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ),
    setDoc(doc(db, `groups/${GROUP_OWN_NAME}`), groupDocument()),
    setDoc(
      doc(db, `groups/${GROUP_JOIN}`),
      groupDocument({ memberIds: ["u1"], joinCode: "ABCD2345" }),
    ),
    setDoc(
      doc(db, "groupInvitations/u1__join__u2"),
      {
        groupId: GROUP_JOIN,
        groupName: "Grupo de prueba",
        inviterId: "u1",
        inviteeId: "u2",
        pairId: "u1__u2",
        status: "pending",
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ),
    setDoc(
      doc(db, `groups/${GROUP_JOIN_REQUEST}`),
      groupDocument({ memberIds: ["u1"], joinCode: "ABCD2346" }),
    ),
    setDoc(
      doc(db, "groupJoinRequests/u1__join-request__u2"),
      {
        groupId: GROUP_JOIN_REQUEST,
        requesterId: "u2",
        joinCode: "ABCD2346",
        status: "pending",
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ),
    setDoc(
      doc(db, `groups/${GROUP_OWN_NAME}/activity/event-name`),
      {
        type: "member-left",
        groupId: GROUP_OWN_NAME,
        actorId: "u2",
        targetUserId: "u2",
        targetName: "Dos",
        changedFields: [],
        createdAt: CREATED_AT,
      },
    ),
  ]);
}

/** 50 retained names, the V1 cap, plus a new member that would push it to 51. */
export const CAPPED_GROUP_NAMES: Record<string, string> = nameMap(50);
