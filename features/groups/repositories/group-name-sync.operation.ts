import {
  collection,
  getDocsFromServer,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { assertServerSnapshot } from "@/shared/lib/local-db/offline-read";

import { setMemberName } from "./group-member-name";
import { GROUPS_COLLECTION } from "./groups.data";
import { mapGroupDocument } from "./groups.mapper";

/**
 * TICKET-092: refresh the caller's own key in every group they belong to. Only
 * the caller's name changes (`firestore.rules` allows one map key), and a group
 * whose stored value already matches is not written. The caller treats a
 * failure as best effort so a denied or offline write never blocks the profile
 * publish.
 */
export async function syncGroupMemberNamesOperation(
  uid: string,
  displayName: string | null,
): Promise<void> {
  const viewer = uid.trim();
  const name = displayName?.trim() ?? "";
  if (viewer.length === 0 || name.length === 0) return;

  const snapshot = await getDocsFromServer(
    query(
      collection(db, GROUPS_COLLECTION),
      where("memberIds", "array-contains", viewer),
    ),
  );
  assertServerSnapshot(snapshot);

  const now = new Date().toISOString();
  const writes: Promise<void>[] = [];

  for (const document of snapshot.docs) {
    const group = mapGroupDocument(
      document.id,
      document.data() as Record<string, unknown>,
    );
    if (!group) continue;

    const memberNames = setMemberName(group.memberNames, viewer, name);
    if (!memberNames) continue;

    writes.push(
      updateDoc(document.ref, { memberNames, updatedAt: now }),
    );
  }

  await Promise.all(writes);
}
