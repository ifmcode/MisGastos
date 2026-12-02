import {
  collection,
  getDocs,
  query,
  where,
  type DocumentReference,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import {
  deleteRefsInBatches,
  updateRefsInBatches,
} from "./account-deletion.batch";
import {
  FRIEND_REQUESTS_COLLECTION,
  GROUP_ACTIVITY_SUBCOLLECTION,
  GROUP_INVITATIONS_COLLECTION,
  GROUP_JOIN_REQUESTS_COLLECTION,
  GROUPS_COLLECTION,
} from "./account-deletion.collections";
import { deleteDocumentsWhereOperation } from "./account-deletion.personal.operations";

/**
 * Both directions live in `participantIds`; the sender disappears too. The
 * rules only allow deleting a pending request, so rejected/cancelled pair
 * documents stay as pseudonymous history of the other participant.
 */
export async function deleteFriendRequestsOperation(
  uid: string,
): Promise<void> {
  const snapshot = await getDocs(
    query(
      collection(db, FRIEND_REQUESTS_COLLECTION),
      where("participantIds", "array-contains", uid),
    ),
  );
  const refs = snapshot.docs
    .filter((document) => document.data().status === "pending")
    .map((document) => document.ref);

  await deleteRefsInBatches(refs);
}

/** Invitations the account received; its own outgoing ones go with the groups. */
export function deleteReceivedGroupInvitationsOperation(
  uid: string,
): Promise<void> {
  return deleteDocumentsWhereOperation(
    GROUP_INVITATIONS_COLLECTION,
    "inviteeId",
    uid,
  );
}

/** Join requests opened by the account in any group. */
export function deleteGroupJoinRequestsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(
    GROUP_JOIN_REQUESTS_COLLECTION,
    "requesterId",
    uid,
  );
}

/**
 * Erases the display-name snapshot of every event that targets the account,
 * keeping the event itself for the other members' history. Only
 * `targetUserId === uid && targetName != null` rows are updated, so a retry is
 * idempotent.
 */
export async function anonymizeGroupActivityOperation(
  groupId: string,
  uid: string,
): Promise<void> {
  const snapshot = await getDocs(
    collection(db, GROUPS_COLLECTION, groupId, GROUP_ACTIVITY_SUBCOLLECTION),
  );
  const refs: DocumentReference[] = [];

  for (const document of snapshot.docs) {
    const data = document.data() as Record<string, unknown>;
    if (data.targetUserId === uid && data.targetName != null) {
      refs.push(document.ref);
    }
  }

  await updateRefsInBatches(refs, { targetName: null });
}
