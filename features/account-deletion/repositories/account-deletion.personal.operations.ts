import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import { deleteSnapshotDocuments } from "./account-deletion.batch";
import {
  APPLIED_MUTATIONS_COLLECTION,
  CATEGORIES_COLLECTION,
  EMAIL_INDEX_COLLECTION,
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

/**
 * `emailIndex/{normalizedEmail}`: the document id is the email, not the uid.
 * Replicates `normalizeFriendEmail` (trim + lowercase) on purpose, so this
 * composition-level module does not depend on the friends schema. An empty
 * email writes nothing. The index is read first because a foreign or corrupt
 * document (another uid) may not be deleted by this caller: skipping it keeps
 * the purge from failing permanently with `permission-denied`. A `not-found`
 * while deleting stays a success in case of a race.
 */
export async function deleteEmailIndexOperation(
  uid: string,
  email: string,
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;

  const reference = doc(db, EMAIL_INDEX_COLLECTION, normalized);
  const snapshot = await getDoc(reference);
  if (!snapshot.exists()) return;

  const stored = snapshot.data() as Record<string, unknown>;
  if (stored.uid !== uid) return;

  try {
    await deleteDoc(reference);
  } catch (error) {
    if (isNotFoundError(error)) return;
    throw error;
  }
}
