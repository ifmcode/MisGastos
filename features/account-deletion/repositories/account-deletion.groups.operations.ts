import {
  collection,
  getDocs,
  query,
  where,
  type DocumentReference,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import { deleteRefsInBatches } from "./account-deletion.batch";
import {
  FRIEND_REQUESTS_COLLECTION,
  GROUP_INVITATIONS_COLLECTION,
  GROUP_JOIN_REQUESTS_COLLECTION,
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
