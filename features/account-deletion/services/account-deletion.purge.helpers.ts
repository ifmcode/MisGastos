import type {
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";

/** The push token is revoked first but never blocks the purge. */
export async function purgePushToken(
  pushTokens: AccountDeletionPushTokensPort,
  uid: string,
): Promise<void> {
  try {
    await pushTokens.purge(uid);
  } catch {
    // Best effort: the server token expires on its own and the purge continues.
  }
}

/** Best effort: restoring a still-valid session must never mask the failure. */
export function restoreLocalWrites(
  localState: AccountDeletionLocalStatePort,
  uid: string,
): void {
  try {
    localState.restore(uid);
  } catch {
    // The next successful login also lifts the revocation.
  }
}
