import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";
import type { FriendsOverview } from "@/features/friends/types/friend.types";
import type { Group } from "@/features/groups/types/group.types";

/** Friends read used to derive the 1:1 blockers. */
export interface AccountDeletionFriendsPort {
  getOverview(uid: string): Promise<FriendsOverview>;
}

/** Groups read plus the deletion leave (activity anonymized by the repo). */
export interface AccountDeletionGroupsPort {
  getGroups(uid: string): Promise<Group[]>;
  /** Non-owner leave that writes no `targetName` snapshot. */
  leaveGroupForDeletion(uid: string, groupId: string): Promise<Group>;
}

/** Group ledger read, owned by the group-expenses feature. */
export interface AccountDeletionGroupExpensesPort {
  getGroupBalances(uid: string, groupId: string): Promise<GroupBalances>;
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
