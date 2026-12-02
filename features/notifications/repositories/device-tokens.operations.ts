import { deleteDoc, doc, setDoc, updateDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";

import type { DeviceTokenRecord } from "../types/device-token.types";
import {
  buildDeviceTokenId,
  toDeviceTokenCreateData,
  toDeviceTokenUpdateData,
} from "../utils/device-token";

export const DEVICE_TOKENS_COLLECTION = "deviceTokens";

/**
 * Ids are `${uid}__${token}`: the owner is part of the id, so the rules can
 * prove ownership without reading the document and the same device signing
 * into another account never collides with the revoked row of the previous one.
 */
export function deviceTokenRef(tokenId: string) {
  return doc(db, DEVICE_TOKENS_COLLECTION, tokenId);
}

function isNotFoundError(error: unknown): boolean {
  return (error as { code?: unknown }).code === "not-found";
}

/**
 * `setDoc` on an existing document is evaluated as an update by the rules, so
 * the create is normally rejected with `permission-denied`; that is the only
 * failure that may fall back to the heartbeat update. A network or auth error
 * must propagate instead of being masked by a second failing write.
 */
function isCreateRejected(error: unknown): boolean {
  return (error as { code?: unknown }).code === "permission-denied";
}

/**
 * Creates the token document. Client reads are denied by the rules, so there is
 * no existence check: when the create is rejected because the document already
 * exists (a re-registration or an OS-rotated token already stored), the update
 * refreshes `lastSeenAt`, `locale` and clears `revokedAt`. Any other failure of
 * both writes propagates to the service.
 */
export async function registerDeviceTokenOperation(
  record: DeviceTokenRecord,
): Promise<void> {
  const reference = deviceTokenRef(buildDeviceTokenId(record.uid, record.token));

  try {
    await setDoc(reference, toDeviceTokenCreateData(record));
  } catch (error) {
    if (!isCreateRejected(error)) throw error;
    await updateDoc(reference, toDeviceTokenUpdateData(record));
  }
}

/**
 * Revokes one token by stamping `revokedAt` and `lastSeenAt`. A missing
 * document (token rotated or already purged) is a no-op so the logout path
 * stays quiet; any other error propagates.
 */
export async function revokeDeviceTokenOperation(
  uid: string,
  token: string,
  at: string,
): Promise<void> {
  const reference = deviceTokenRef(buildDeviceTokenId(uid, token));

  try {
    await updateDoc(reference, { revokedAt: at, lastSeenAt: at });
  } catch (error) {
    if (isNotFoundError(error)) return;
    throw error;
  }
}

/**
 * Account-purge delete (TICKET-081): removes the owner-scoped document by its
 * deterministic id. `deleteDoc` on a missing document already resolves; a
 * `not-found` from a stale SDK is tolerated so the retry stays safe.
 */
export async function deleteDeviceTokenOperation(
  uid: string,
  token: string,
): Promise<void> {
  const reference = deviceTokenRef(buildDeviceTokenId(uid, token));

  try {
    await deleteDoc(reference);
  } catch (error) {
    if (isNotFoundError(error)) return;
    throw error;
  }
}
