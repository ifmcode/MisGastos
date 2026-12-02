import type { Group } from "@/features/groups/types/group.types";

import {
  anonymizeGroupActivityOperation,
  deleteFriendRequestsOperation,
  deleteGroupJoinRequestsOperation,
  deleteReceivedGroupInvitationsOperation,
} from "./account-deletion.groups.operations";
import {
  deleteAppliedMutationsOperation,
  deleteCategoriesOperation,
  deleteNotificationsOperation,
  deletePublicProfileOperation,
  deleteTransactionsOperation,
  deleteTransfersOperation,
  deleteUserDocumentsOperation,
  deleteWalletsOperation,
} from "./account-deletion.personal.operations";
import { purgeSoleMemberGroupOperation } from "./account-deletion.purge-group.operation";
import type { IAccountDeletionRepository } from "./account-deletion.repository";
import { unlinkRetainedSettlementsOperation } from "./account-deletion.settlements.operations";

/** Thin Firestore implementation; the operations own the query shapes. */
export class FirebaseAccountDeletionRepository
  implements IAccountDeletionRepository
{
  deleteFriendRequests(uid: string): Promise<void> {
    return deleteFriendRequestsOperation(uid);
  }

  deleteReceivedGroupInvitations(uid: string): Promise<void> {
    return deleteReceivedGroupInvitationsOperation(uid);
  }

  deleteGroupJoinRequests(uid: string): Promise<void> {
    return deleteGroupJoinRequestsOperation(uid);
  }

  anonymizeGroupActivity(groupId: string, uid: string): Promise<void> {
    return anonymizeGroupActivityOperation(groupId, uid);
  }

  unlinkRetainedSettlements(uid: string): Promise<void> {
    return unlinkRetainedSettlementsOperation(uid);
  }

  purgeSoleMemberGroup(group: Group, uid: string): Promise<void> {
    return purgeSoleMemberGroupOperation(group, uid);
  }

  deleteTransactions(uid: string): Promise<void> {
    return deleteTransactionsOperation(uid);
  }

  deleteTransfers(uid: string): Promise<void> {
    return deleteTransfersOperation(uid);
  }

  deleteWallets(uid: string): Promise<void> {
    return deleteWalletsOperation(uid);
  }

  deleteCategories(uid: string): Promise<void> {
    return deleteCategoriesOperation(uid);
  }

  deleteNotifications(uid: string): Promise<void> {
    return deleteNotificationsOperation(uid);
  }

  deleteUserDocuments(uid: string): Promise<void> {
    return deleteUserDocumentsOperation(uid);
  }

  deletePublicProfile(uid: string): Promise<void> {
    return deletePublicProfileOperation(uid);
  }

  deleteAppliedMutations(uid: string): Promise<void> {
    return deleteAppliedMutationsOperation(uid);
  }
}
