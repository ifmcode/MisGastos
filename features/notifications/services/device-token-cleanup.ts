import type { IDeviceTokensRepository } from "../repositories/device-tokens.repository";
import { normalizeDeviceTokenUid } from "../utils/device-token";
import {
  clearRegisteredDeviceToken,
  readRegisteredDeviceToken,
} from "./device-token-store";

/**
 * Logout cleanup: reads the token this account persisted on the device and
 * revokes it. Never throws. The local copy is kept on purpose because a write
 * queued offline can still fail after `signOut`, and the next session of that
 * account needs the token to retry the revoke.
 */
export async function revokePersistedPushToken(
  repository: IDeviceTokensRepository,
  ownerId: string,
): Promise<boolean> {
  const uid = normalizeDeviceTokenUid(ownerId);
  if (!uid) return false;

  try {
    const token = await readRegisteredDeviceToken(uid);
    if (!token) return false;

    await repository.revokeDeviceToken(uid, token, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

/**
 * Account-purge cleanup (TICKET-081): reads the persisted token, revokes it,
 * hard-deletes the document and clears the local copy. Never throws: a missing
 * token or a failure returns `false` so the account purge can continue.
 */
export async function purgePersistedPushToken(
  repository: IDeviceTokensRepository,
  ownerId: string,
): Promise<boolean> {
  const uid = normalizeDeviceTokenUid(ownerId);
  if (!uid) return false;

  try {
    const token = await readRegisteredDeviceToken(uid);
    if (!token) return false;

    await repository.revokeDeviceToken(uid, token, new Date().toISOString());
    await repository.deleteDeviceToken(uid, token);
    await clearRegisteredDeviceToken(uid);

    return true;
  } catch {
    return false;
  }
}
