import type { CurrencyCode } from "@/shared/constants/currencies";

/** Why the account cannot be deleted yet. */
export type AccountDeletionBlockerKind = "friend" | "group" | "owned-group";

/**
 * One settled-balance blocker. `netCents` is signed (positive: the peer or the
 * group owes the viewer) and `null` only for `owned-group`. Only debts where
 * the deleting account is a party block the deletion; debts between other
 * members are their own concern.
 */
export interface AccountDeletionBlocker {
  kind: AccountDeletionBlockerKind;
  id: string;
  name: string;
  currency: CurrencyCode | null;
  netCents: number | null;
}

/** Derived from live friends and group ledgers, never from a cached flag. */
export interface AccountDeletionStatus {
  settled: boolean;
  blockers: AccountDeletionBlocker[];
}

/** Current Firebase Auth identity the purge operates on. */
export interface AccountDeletionIdentity {
  uid: string;
  email: string | null;
  providerIds: string[];
}

/** Recent reauthentication input; the UI picks the method it can offer. */
export type AccountDeletionCredentials =
  | { method: "password"; password: string }
  | { method: "google" };

/** Stable domain codes; the UI translates them and never sees a sentence. */
export type AccountDeletionErrorCode =
  | "SIGN_IN_REQUIRED"
  | "OFFLINE"
  | "PENDING_CHANGES"
  | "BALANCE_NOT_SETTLED"
  | "OWNED_GROUP"
  | "REAUTH_REQUIRED"
  | "REAUTH_CANCELLED"
  | "INVALID_PASSWORD"
  | "REAUTH_FAILED"
  | "DELETE_FAILED";
