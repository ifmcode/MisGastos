import type { Group } from "@/features/groups/types/group.types";

/**
 * Persistence contract of the account purge. Every method is idempotent: a
 * retried deletion finds empty results or missing documents and resolves, so a
 * partial failure never leaves the account half-deleted. Owner scoping is
 * enforced again by `firestore.rules`; the service never trusts the caller id.
 */
export interface IAccountDeletionRepository {
  /** Friend requests in both directions (`participantIds` contains the uid). */
  deleteFriendRequests(uid: string): Promise<void>;

  /** Invitations received by the account. */
  deleteReceivedGroupInvitations(uid: string): Promise<void>;

  /** Join requests opened by the account. */
  deleteGroupJoinRequests(uid: string): Promise<void>;

  /** Clears the display-name snapshot of the account's group activity rows. */
  anonymizeGroupActivity(groupId: string, uid: string): Promise<void>;

  /**
   * Clears the receiver wallet/category/movement link of every retained
   * settlement where the account is the creditor. Without it, deleting the
   * linked income would leave the other member's settlement permanently
   * blocked, because only the creditor may unlink it.
   */
  unlinkRetainedSettlements(uid: string): Promise<void>;

  /**
   * Deletes the account's records of a group whose only member is its owner.
   * Ledger rows created by former members are retained, not deleted.
   */
  purgeSoleMemberGroup(group: Group, uid: string): Promise<void>;

  deleteTransactions(uid: string): Promise<void>;

  deleteTransfers(uid: string): Promise<void>;

  deleteWallets(uid: string): Promise<void>;

  deleteCategories(uid: string): Promise<void>;

  deleteNotifications(uid: string): Promise<void>;

  /** `users` profile documents (auto id, uid in a field). */
  deleteUserDocuments(uid: string): Promise<void>;

  deletePublicProfile(uid: string): Promise<void>;

  /** Offline idempotency markers written by the sync executor. */
  deleteAppliedMutations(uid: string): Promise<void>;
}
