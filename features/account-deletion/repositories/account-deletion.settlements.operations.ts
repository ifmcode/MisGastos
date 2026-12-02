import { collection, getDocs, query, where, type DocumentReference } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { nextRevision } from "@/shared/utils/revision";

import { runWritesInBatches } from "./account-deletion.batch";
import {
  GROUP_SETTLEMENTS_COLLECTION,
  SETTLEMENTS_COLLECTION,
} from "./account-deletion.collections";

interface ReceiverLinkRow {
  reference: DocumentReference;
  revision: number;
}

function hasReceiverLink(data: Record<string, unknown>): boolean {
  return (
    data.receiverWalletId != null ||
    data.receiverCategoryId != null ||
    data.receiverTransactionId != null
  );
}

/**
 * The deleted account is the creditor (`toUserId`) of some settlements whose
 * linked income lives in `transactions`. The ledger rows are retained for the
 * debtor, but the movement is about to be deleted; only the creditor may clear
 * the link, so it must happen before the transaction purge. A retry finds the
 * links already empty and writes nothing.
 */
export async function unlinkRetainedSettlementsOperation(
  uid: string,
): Promise<void> {
  const rows: ReceiverLinkRow[] = [];
  const [direct, group] = await Promise.all([
    getDocs(
      query(
        collection(db, SETTLEMENTS_COLLECTION),
        where("participantIds", "array-contains", uid),
      ),
    ),
    getDocs(
      query(
        collection(db, GROUP_SETTLEMENTS_COLLECTION),
        where("participantIds", "array-contains", uid),
      ),
    ),
  ]);

  collectReceiverLinks(direct.docs, uid, rows);
  collectReceiverLinks(group.docs, uid, rows);

  const now = new Date().toISOString();
  await runWritesInBatches(rows, (batch, row) => {
    batch.update(row.reference, {
      receiverWalletId: null,
      receiverCategoryId: null,
      receiverTransactionId: null,
      updatedAt: now,
      revision: row.revision,
    });
  });
}

function collectReceiverLinks(
  documents: ReadonlyArray<{
    ref: DocumentReference;
    data: () => Record<string, unknown>;
  }>,
  uid: string,
  rows: ReceiverLinkRow[],
): void {
  for (const document of documents) {
    const data = document.data();

    if (
      data.toUserId === uid &&
      data.deletedAt == null &&
      hasReceiverLink(data)
    ) {
      rows.push({
        reference: document.ref,
        revision: nextRevision(data),
      });
    }
  }
}
