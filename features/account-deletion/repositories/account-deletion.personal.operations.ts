import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import { deleteSnapshotDocuments } from "./account-deletion.batch";
import {
  APPLIED_MUTATIONS_COLLECTION,
  CATEGORIES_COLLECTION,
  NOTIFICATIONS_COLLECTION,
  PUBLIC_PROFILES_COLLECTION,
  TRANSACTIONS_COLLECTION,
  TRANSFERS_COLLECTION,
  USERS_COLLECTION,
  WALLETS_COLLECTION,
} from "./account-deletion.collections";

function isNotFoundError(error: unknown): boolean {
  return (error as { code?: unknown }).code === "not-found";
}

/**
 * Deletes every document whose `field` equals `value`. These are single-field
 * equality queries, so no composite index is needed; an empty result resolves
 * without a write.
 */
export async function deleteDocumentsWhereOperation(
  collectionName: string,
  field: string,
  value: string,
): Promise<void> {
  const snapshot = await getDocs(
    query(collection(db, collectionName), where(field, "==", value)),
  );

  await deleteSnapshotDocuments(snapshot);
}

export function deleteTransactionsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(TRANSACTIONS_COLLECTION, "ownerId", uid);
}

export function deleteTransfersOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(TRANSFERS_COLLECTION, "ownerId", uid);
}

export function deleteWalletsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(WALLETS_COLLECTION, "ownerId", uid);
}

export function deleteCategoriesOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(CATEGORIES_COLLECTION, "ownerId", uid);
}

export function deleteNotificationsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(NOTIFICATIONS_COLLECTION, "userId", uid);
}

/** Profiles are stored under an auto id with the uid in a field. */
export function deleteUserDocumentsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(USERS_COLLECTION, "uid", uid);
}

export function deleteAppliedMutationsOperation(uid: string): Promise<void> {
  return deleteDocumentsWhereOperation(
    APPLIED_MUTATIONS_COLLECTION,
    "ownerId",
    uid,
  );
}

/** `publicProfiles/{uid}`: a missing document is already the desired state. */
export async function deletePublicProfileOperation(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, PUBLIC_PROFILES_COLLECTION, uid));
  } catch (error) {
    if (isNotFoundError(error)) return;
    throw error;
  }
}
