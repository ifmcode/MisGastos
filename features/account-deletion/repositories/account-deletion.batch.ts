import {
  writeBatch,
  type DocumentReference,
  type QuerySnapshot,
  type WriteBatch,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

/** Firestore allows 500 writes per batch; keep a margin for future additions. */
export const MAX_BATCH_WRITES = 400;

/** Splits a list into batches of at most `MAX_BATCH_WRITES` items. */
export function chunkItems<T>(
  items: readonly T[],
  size = MAX_BATCH_WRITES,
): T[][] {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

/**
 * Applies one write per item, committing a batch every `MAX_BATCH_WRITES`
 * items. Empty input resolves without touching Firestore, so a purge of an
 * already-clean account is a no-op.
 */
export async function runWritesInBatches<T>(
  items: readonly T[],
  apply: (batch: WriteBatch, item: T) => void,
): Promise<void> {
  for (const chunk of chunkItems(items)) {
    const batch = writeBatch(db);
    for (const item of chunk) apply(batch, item);
    await batch.commit();
  }
}

export function deleteRefsInBatches(
  refs: readonly DocumentReference[],
): Promise<void> {
  return runWritesInBatches(refs, (batch, reference) => {
    batch.delete(reference);
  });
}

export function updateRefsInBatches(
  refs: readonly DocumentReference[],
  data: Record<string, unknown>,
): Promise<void> {
  return runWritesInBatches(refs, (batch, reference) => {
    batch.update(reference, data);
  });
}

/** Deletes every document a query returns; an empty result is a no-op. */
export async function deleteSnapshotDocuments(
  snapshot: QuerySnapshot,
): Promise<void> {
  await deleteRefsInBatches(snapshot.docs.map((document) => document.ref));
}


