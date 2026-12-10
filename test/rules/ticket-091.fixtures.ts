import type { RulesTestContext } from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";

import {
  CREATED_AT,
  UPDATED_AT,
  friendship,
  group,
  publicProfile,
} from "./ticket-087.fixtures";

type RulesFirestore = ReturnType<RulesTestContext["firestore"]>;

/** Valid `sharedExpenses` document between the caller and the counterparty. */
export function sharedExpenseDocument(
  viewerUid: string,
  counterpartyUid: string,
): Record<string, unknown> {
  const participantIds = [viewerUid, counterpartyUid].sort();

  return {
    participantIds,
    pairId: participantIds.join("__"),
    payerId: viewerUid,
    amountCents: 1000,
    currency: "EUR",
    splitMode: "equal",
    participants: [
      { userId: participantIds[0], shareCents: 500 },
      { userId: participantIds[1], shareCents: 500 },
    ],
    description: "Dinner",
    date: "2026-12-09",
    walletId: null,
    categoryId: null,
    linkedTransactionId: null,
    createdBy: viewerUid,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
    deletedAt: null,
    revision: 0,
  };
}

/** Pending invitation from `u1` to the deleted `u3`, exact create shape. */
export function groupInvitationDocument(): Record<string, unknown> {
  return {
    groupId: "u1__group-1",
    groupName: "Grupo de prueba",
    inviterId: "u1",
    inviteeId: "u3",
    pairId: "u1__u3",
    status: "pending",
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  };
}

/**
 * `u3` is the deleted account: the friendship survives, its profile is gone.
 * `u2` is the live counterparty. Seeded with rules disabled.
 */
export async function seedDeletedAccountFixtures(
  db: RulesFirestore,
): Promise<void> {
  await Promise.all([
    setDoc(doc(db, "publicProfiles/u1"), publicProfile("u1")),
    setDoc(doc(db, "publicProfiles/u2"), publicProfile("u2")),
    setDoc(doc(db, "friendships/u1__u2"), friendship("u1", "u2")),
    setDoc(doc(db, "friendships/u1__u3"), friendship("u1", "u3")),
    // Historical record between u1 and the deleted u3: readable, editable and
    // soft-deletable by the surviving participant.
    setDoc(
      doc(db, "sharedExpenses/historic-u1-u3"),
      sharedExpenseDocument("u1", "u3"),
    ),
    setDoc(doc(db, "groups/u1__group-1"), group("u1", ["u1"])),
  ]);
}
