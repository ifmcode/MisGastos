import type { DocumentReference, Firestore } from "firebase-admin/firestore";

export const PUSH_DELIVERIES_COLLECTION = "pushDeliveries";

/** Cloud Functions retries a failed event a bounded number of times. */
const MAX_ATTEMPTS = 5;
/** A `sending` marker older than this was left by a dead instance and may retry. */
const SENDING_STALE_MS = 10 * 60 * 1000;

export interface PushMarkerContext {
  notificationId: string;
  userId: string;
  type: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

function readStatus(data: Record<string, unknown>): string | null {
  return typeof data.status === "string" ? data.status : null;
}

function readAttempts(data: Record<string, unknown>): number {
  return typeof data.attempts === "number" ? data.attempts : 0;
}

/**
 * A `sending` marker is only a lock while its worker is alive. After the stale
 * window it is reclaimable, so an instance killed between the claim and the
 * send cannot lose the push forever. A missing or malformed stamp is stale.
 */
function isStaleSending(
  data: Record<string, unknown>,
  now: number,
): boolean {
  const updatedAt = data.updatedAt;
  if (typeof updatedAt !== "string") return true;

  const time = Date.parse(updatedAt);
  return Number.isNaN(time) || now - time >= SENDING_STALE_MS;
}

/**
 * Exactly-once claim of one `notificationId` in `pushDeliveries`. A marker in
 * `sent` or `sending` means the event was already handled (a retried trigger or
 * a concurrent worker), so nothing is sent again. A `failed` marker may retry
 * because the previous attempt never completed.
 */
export async function claimDelivery(
  db: Firestore,
  marker: DocumentReference,
  context: PushMarkerContext,
): Promise<boolean> {
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(marker);
    const stored = snapshot.exists ? snapshot.data() ?? {} : {};

    const status = readStatus(stored);
    const attempts = readAttempts(stored);

    if (status === "sent") return false;
    if (status === "sending" && !isStaleSending(stored, Date.now())) return false;
    if (attempts >= MAX_ATTEMPTS) return false;

    transaction.set(
      marker,
      {
        notificationId: context.notificationId,
        userId: context.userId,
        type: context.type,
        status: "sending",
        attempts: attempts + 1,
        updatedAt: nowIso(),
      },
      { merge: true },
    );

    return true;
  });
}

/** Counters of the processed event; the marker stays readable for audits. */
export async function markDeliverySent(
  marker: DocumentReference,
  sent: number,
  failed: number,
): Promise<void> {
  await marker.set(
    {
      status: "sent",
      sentCount: sent,
      failedCount: failed,
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

/**
 * A failed attempt is recorded and never masks the original error. The trigger
 * retries the event, and `claimDelivery` stops after `MAX_ATTEMPTS`, so the
 * marker is both the trace and the retry bound.
 */
export async function markDeliveryFailed(
  marker: DocumentReference,
): Promise<void> {
  try {
    await marker.set({ status: "failed", updatedAt: nowIso() }, { merge: true });
  } catch {
    return;
  }
}
