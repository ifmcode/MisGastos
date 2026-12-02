import { getFriendsService } from "@/features/friends/services/friends.factory";
import { getGroupExpensesService } from "@/features/group-expenses/services/group-expenses.factory";
import { getGroupsService } from "@/features/groups/services/groups.factory";

import { FirebaseAccountDeletionAuth } from "../repositories/firebase-account-deletion-auth";
import { FirebaseAccountDeletionRepository } from "../repositories/firebase-account-deletion.repository";
import { AccountDeletionService } from "./account-deletion.service";
import {
  createAccountDeletionConnectivityPort,
  createAccountDeletionLocalStatePort,
  createAccountDeletionPushTokensPort,
} from "./account-deletion.ports";

let accountDeletionServiceInstance: AccountDeletionService | null = null;

/** Wire the implementations once; the deletion screen shares the instance. */
export function getAccountDeletionService(): AccountDeletionService {
  if (!accountDeletionServiceInstance) {
    accountDeletionServiceInstance = new AccountDeletionService(
      new FirebaseAccountDeletionRepository(),
      new FirebaseAccountDeletionAuth(),
      getFriendsService(),
      getGroupsService(),
      getGroupExpensesService(),
      createAccountDeletionConnectivityPort(),
      createAccountDeletionLocalStatePort(),
      createAccountDeletionPushTokensPort(),
    );
  }

  return accountDeletionServiceInstance;
}
