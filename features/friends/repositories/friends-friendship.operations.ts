import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getDocsFromServer,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { assertServerSnapshot } from "@/shared/lib/local-db/offline-read";

import type { Friendship } from "../types/friend.types";
import { mapFriendshipDocument } from "./friends.mapper";

export const FRIENDSHIPS_COLLECTION = "friendships";

export async function getFriendshipOperation(
  friendshipId: string,
): Promise<Friendship | null> {
  const snapshot = await getDoc(doc(db, FRIENDSHIPS_COLLECTION, friendshipId));
  if (!snapshot.exists()) return null;

  return mapFriendshipDocument(
    snapshot.id,
    snapshot.data() as Record<string, unknown>,
  );
}

/** `array-contains` on the sorted members; no composite index needed. */
export async function getFriendshipsOperation(
  uid: string,
): Promise<Friendship[]> {
  const snapshot = await getDocs(
    query(
      collection(db, FRIENDSHIPS_COLLECTION),
      where("memberIds", "array-contains", uid),
    ),
  );
  assertServerSnapshot(snapshot);

  const friendships: Friendship[] = [];

  for (const document of snapshot.docs) {
    const friendship = mapFriendshipDocument(
      document.id,
      document.data() as Record<string, unknown>,
    );
    if (friendship) friendships.push(friendship);
  }

  return friendships;
}

export async function deleteFriendshipOperation(
  friendshipId: string,
): Promise<void> {
  await deleteDoc(doc(db, FRIENDSHIPS_COLLECTION, friendshipId));
}

/**
 * TICKET-092: refresh the caller's own name snapshot on every friendship. Only
 * the caller's field may change, so the other member's retained name is never
 * rewritten from this device. Server data only: an offline read rejects and the
 * caller ignores it, so a stale cached friendship never overwrites a newer
 * snapshot. A name that did not change is not written; the next sync retries.
 */
export async function syncFriendshipNamesOperation(
  uid: string,
  displayName: string | null,
): Promise<void> {
  const viewer = uid.trim();
  const name = displayName?.trim() ?? "";
  if (viewer.length === 0 || name.length === 0) return;

  const snapshot = await getDocsFromServer(
    query(
      collection(db, FRIENDSHIPS_COLLECTION),
      where("memberIds", "array-contains", viewer),
    ),
  );

  const now = new Date().toISOString();
  const writes: Promise<void>[] = [];

  for (const document of snapshot.docs) {
    const friendship = mapFriendshipDocument(
      document.id,
      document.data() as Record<string, unknown>,
    );
    if (!friendship) continue;

    const field =
      friendship.requesterId === viewer
        ? "requesterName"
        : friendship.recipientId === viewer
          ? "recipientName"
          : null;
    if (!field) continue;
    if (friendship[field] === name) continue;

    writes.push(updateDoc(document.ref, { [field]: name, updatedAt: now }));
  }

  await Promise.all(writes);
}
