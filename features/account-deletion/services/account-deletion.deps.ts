import type { Group } from "@/features/groups/types/group.types";

/**
 * Groups read plus the deletion writes. The purge re-reads every group, promotes
 * the chosen successor and leaves without the settled-balance guard.
 */
export interface AccountDeletionGroupsPort {
  getGroups(uid: string): Promise<Group[]>;
  /** Promotes the chosen successor before the leave (skipped when already done). */
  transferOwnershipForDeletion(
    uid: string,
    groupId: string,
    newOwnerId: string,
  ): Promise<Group>;
  /** Non-owner leave that writes no `targetName` and skips the balance guard. */
  leaveGroupForDeletion(uid: string, groupId: string): Promise<Group>;
}

export interface AccountDeletionConnectivityPort {
  isOnline(): Promise<boolean>;
}

export interface AccountDeletionPendingState {
  pendingCount: number;
  conflictCount: number;
}

/** Local offline state: pending mutations, conflicts and the local purge. */
export interface AccountDeletionLocalStatePort {
  readPending(uid: string): Promise<AccountDeletionPendingState>;
  /** Revokes writes and drops every local row of the account. */
  purge(uid: string): Promise<void>;
  /**
   * Lifts the write revocation when the purge ran but the account survived a
   * later failure, so a still-valid session can keep caching and queueing.
   */
  restore(uid: string): void;
}

/** Expo push token of this device (revoke + delete), best effort. */
export interface AccountDeletionPushTokensPort {
  purge(uid: string): Promise<void>;
}
