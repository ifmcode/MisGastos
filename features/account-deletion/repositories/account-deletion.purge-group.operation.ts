import { collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";

import { db } from "@/lib/firebase";
import type { Group } from "@/features/groups/types/group.types";

import { deleteRefsInBatches } from "./account-deletion.batch";
import {
  GROUP_ACTIVITY_SUBCOLLECTION,
  GROUP_CODES_COLLECTION,
  GROUP_EXPENSES_COLLECTION,
  GROUP_INVITATIONS_COLLECTION,
  GROUP_JOIN_REQUESTS_COLLECTION,
  GROUP_SETTLEMENTS_COLLECTION,
  GROUPS_COLLECTION,
} from "./account-deletion.collections";
import { deleteDocumentsWhereOperation } from "./account-deletion.personal.operations";

/**
 * Deletes the account's records of a group whose only member is the owner, then
 * the join-code projection and the group document. Ledger rows created by
 * former members are retained: the purge must never delete another person's
 * financial history, even when they no longer belong to the group. The caller
 * proves ownership and single membership; rules re-check both and the row
 * predicate. A retry finds empty results and is safe.
 */
export async function purgeSoleMemberGroupOperation(
  group: Group,
  uid: string,
): Promise<void> {
  await deleteGroupActivity(group.id);
  await deleteOwnedGroupRows(
    GROUP_EXPENSES_COLLECTION,
    group.id,
    (data) => data.createdBy === uid || data.payerId === uid,
  );
  await deleteOwnedGroupRows(
    GROUP_SETTLEMENTS_COLLECTION,
    group.id,
    (data) =>
      data.createdBy === uid ||
      data.fromUserId === uid ||
      data.toUserId === uid,
  );
  await deleteDocumentsWhereOperation(
    GROUP_INVITATIONS_COLLECTION,
    "groupId",
    group.id,
  );
  await deleteDocumentsWhereOperation(
    GROUP_JOIN_REQUESTS_COLLECTION,
    "groupId",
    group.id,
  );

  if (group.joinCode) {
    await deleteDoc(doc(db, GROUP_CODES_COLLECTION, group.joinCode));
  }

  await deleteDoc(doc(db, GROUPS_COLLECTION, group.id));
}

async function deleteGroupActivity(groupId: string): Promise<void> {
  const snapshot = await getDocs(
    collection(db, GROUPS_COLLECTION, groupId, GROUP_ACTIVITY_SUBCOLLECTION),
  );

  await deleteRefsInBatches(snapshot.docs.map((document) => document.ref));
}

/** Deletes only the group ledger rows attributable to the deleting account. */
async function deleteOwnedGroupRows(
  collectionName: string,
  groupId: string,
  owns: (data: Record<string, unknown>) => boolean,
): Promise<void> {
  const snapshot = await getDocs(
    query(collection(db, collectionName), where("groupId", "==", groupId)),
  );
  const refs = snapshot.docs
    .filter((document) => owns(document.data()))
    .map((document) => document.ref);

  await deleteRefsInBatches(refs);
}
