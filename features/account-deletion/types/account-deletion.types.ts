import type {
  Group,
  GroupMember,
} from "@/features/groups/types/group.types";
import type { CurrencyCode } from "@/shared/constants/currencies";

/** Legacy blocker kinds kept for the current screen's prop types. */
export type AccountDeletionBlockerKind = "friend" | "group" | "owned-group";

/**
 * Legacy settled-balance row. TICKET-087 removed the gate, so the status never
 * creates one; the shape is retained only by the old service contract.
 */
export interface AccountDeletionBlocker {
  kind: AccountDeletionBlockerKind;
  id: string;
  name: string;
  currency: CurrencyCode | null;
  netCents: number | null;
}

/**
 * Legacy status shape kept for the service contract. TICKET-087 removed the
 * settled-ledger gate: the status is always ready and there are no blockers.
 */
export interface AccountDeletionStatus {
  settled: boolean;
  blockers: AccountDeletionBlocker[];
}

/** Chosen successor uid per owned group id, validated against the live group. */
export type AccountDeletionSuccessors = Record<string, string>;

/** Owned group that keeps living after deletion, with its resolved members. */
export interface AccountDeletionOwnedGroup {
  group: Group;
  members: GroupMember[];
}

/** Optional input of the destructive call; successors cover owned groups. */
export interface AccountDeletionOptions {
  successors?: AccountDeletionSuccessors;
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
  | "SUCCESSOR_REQUIRED"
  | "INVALID_SUCCESSOR"
  | "REAUTH_REQUIRED"
  | "REAUTH_CANCELLED"
  | "INVALID_PASSWORD"
  | "REAUTH_FAILED"
  | "DELETE_FAILED";
