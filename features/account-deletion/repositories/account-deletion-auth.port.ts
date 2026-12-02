import type { AccountDeletionIdentity } from "../types/account-deletion.types";

/**
 * Auth boundary of the purge. Reauthentication is required by Firebase before
 * `deleteUser`; the adapter never maps error codes, the service does.
 */
export interface IAccountDeletionAuthPort {
  /** `null` when there is no signed-in Firebase user. */
  getIdentity(): AccountDeletionIdentity | null;

  /** Recent reauthentication with the account password. */
  reauthenticateWithPassword(password: string): Promise<void>;

  /** Recent reauthentication with the Google identity provider. */
  reauthenticateWithGoogle(): Promise<void>;

  /** Deletes the current Firebase Auth user (last destructive step). */
  deleteCurrentUser(): Promise<void>;
}
