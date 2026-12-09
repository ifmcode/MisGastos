import type { RulesTestContext } from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";

type RulesFirestore = ReturnType<RulesTestContext["firestore"]>;

export const CREATED_AT = "2026-12-08T10:00:00.000Z";
export const UPDATED_AT = "2026-12-08T12:00:00.000Z";

export const GROUP_MAIN = "group-main";
export const GROUP_TRANSFER = "group-transfer";
export const GROUP_LEAVE = "group-leave";

export function publicProfile(uid: string): Record<string, unknown> {
  return {
    uid,
    displayName: `User ${uid}`,
    email: `${uid}@example.test`,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  };
}

export function friendship(first: string, second: string): Record<string, unknown> {
  const memberIds = [first, second].sort();
  return {
    memberIds,
    requesterId: memberIds[0],
    recipientId: memberIds[1],
    createdAt: CREATED_AT,
  };
}

export function group(
  ownerId: string,
  memberIds: string[],
): Record<string, unknown> {
  return {
    ownerId,
    createdBy: ownerId,
    memberIds,
    name: "Grupo de prueba",
    description: null,
    defaultCurrency: "EUR",
    joinCode: "ABCD2345",
    simplifyDebts: true,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  };
}

/** Full 1:1 write-off by `u1` against the deleted `u3`. */
export function settlementDocument(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    participantIds: ["u1", "u3"],
    pairId: "u1__u3",
    fromUserId: "u3",
    toUserId: "u1",
    amountCents: 2500,
    currency: "EUR",
    date: "2026-12-08",
    note: "",
    receiverWalletId: null,
    receiverCategoryId: null,
    receiverTransactionId: null,
    writeOff: true,
    createdBy: "u1",
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    deletedAt: null,
    revision: 0,
    ...overrides,
  };
}

/** Pre-TICKET-087 settlement: the `writeOff` key is absent, not false. */
export function legacySettlementDocument(): Record<string, unknown> {
  const data = settlementDocument();
  delete data.writeOff;
  return data;
}

/** Full group write-off by `u1` against the deleted `u3`. */
export function groupSettlementDocument(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    groupId: GROUP_MAIN,
    participantIds: ["u1", "u3"],
    pairId: "u1__u3",
    fromUserId: "u3",
    toUserId: "u1",
    amountCents: 1500,
    currency: "EUR",
    date: "2026-12-08",
    note: "",
    receiverWalletId: null,
    receiverCategoryId: null,
    receiverTransactionId: null,
    writeOff: true,
    createdBy: "u1",
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    deletedAt: null,
    revision: 0,
    ...overrides,
  };
}

/**
 * `u1` owner/member, `u2` active member, `u3` deleted counterparty (no profile),
 * `u4` live counterparty (with profile). Seeded with rules disabled.
 */
export async function seedDeletionFixtures(db: RulesFirestore): Promise<void> {
  await Promise.all([
    setDoc(doc(db, "publicProfiles/u1"), publicProfile("u1")),
    setDoc(doc(db, "publicProfiles/u2"), publicProfile("u2")),
    setDoc(doc(db, "publicProfiles/u4"), publicProfile("u4")),
    setDoc(doc(db, "friendships/u1__u3"), friendship("u1", "u3")),
    setDoc(doc(db, "friendships/u1__u4"), friendship("u1", "u4")),
    setDoc(doc(db, `groups/${GROUP_MAIN}`), group("u1", ["u1", "u2"])),
    setDoc(doc(db, `groups/${GROUP_TRANSFER}`), group("u1", ["u1", "u2"])),
    setDoc(doc(db, `groups/${GROUP_LEAVE}`), group("u1", ["u1", "u2"])),
    setDoc(
      doc(db, "settlements/active-settlement"),
      settlementDocument({ writeOff: false }),
    ),
    setDoc(
      doc(db, "settlements/legacy-settlement"),
      legacySettlementDocument(),
    ),
    // Non-zero pair debt so the leave test proves rules never sum balances.
    setDoc(
      doc(db, `groupSettlements/${GROUP_LEAVE}__debt`),
      groupSettlementDocument({
        groupId: GROUP_LEAVE,
        participantIds: ["u1", "u2"],
        pairId: "u1__u2",
        fromUserId: "u2",
        toUserId: "u1",
        amountCents: 5000,
        writeOff: false,
        createdBy: "u2",
      }),
    ),
  ]);
}
