import type { IAccountDeletionAuthPort } from "../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../repositories/account-deletion.repository";
import type { AccountDeletionSuccessors } from "../types/account-deletion.types";
import type {
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";
import { AccountDeletionError } from "./account-deletion.errors";
import { runAccountDeletionStep } from "./account-deletion.guards";
import { purgeGroupMembership } from "./account-deletion.purge-groups";
import { purgePushToken, restoreLocalWrites } from "./account-deletion.purge.helpers";
import { isRequiresRecentLoginError } from "./account-deletion.reauth";
import { assertAccountDeletionSuccessors } from "./account-deletion.successors";

export interface AccountDeletionPurgeDeps {
  repository: IAccountDeletionRepository;
  groups: AccountDeletionGroupsPort;
  pushTokens: AccountDeletionPushTokensPort;
  localState: AccountDeletionLocalStatePort;
  auth: IAccountDeletionAuthPort;
}

/**
 * Purge stages: push token, pending requests, settlement links, groups and
 * personal collections. Each stage reports `DELETE_FAILED` with the stage to
 * retry; every operation is idempotent. A group with other members is handed
 * over to its chosen successor before the account leaves it.
 */
export async function purgeAccountData(
  deps: AccountDeletionPurgeDeps,
  uid: string,
  email: string | null,
  successors: AccountDeletionSuccessors,
): Promise<void> {
  await purgePushToken(deps.pushTokens, uid);

  await runAccountDeletionStep("pending-requests", async () => {
    await deps.repository.deleteFriendRequests(uid);
    await deps.repository.deleteReceivedGroupInvitations(uid);
    await deps.repository.deleteGroupJoinRequests(uid);
  });

  await runAccountDeletionStep("groups", async () => {
    const groups = await deps.groups.getGroups(uid);
    // Defensive re-read: a group or member may have changed since selection.
    assertAccountDeletionSuccessors(groups, uid, successors);

    // Clear the receiver link of every retained settlement before the linked
    // incomes are deleted. The query is participant-scoped, so it also covers
    // groups the account left before deleting.
    await deps.repository.unlinkRetainedSettlements(uid);

    for (const group of groups) {
      await purgeGroupMembership(deps, uid, group, successors);
    }
  });

  await runAccountDeletionStep("personal-data", async () => {
    await deps.repository.deleteTransactions(uid);
    await deps.repository.deleteTransfers(uid);
    await deps.repository.deleteWallets(uid);
    await deps.repository.deleteCategories(uid);
    await deps.repository.deleteUserDocuments(uid);
    await deps.repository.deletePublicProfile(uid);
    // The email index lives under the normalized email, not the uid, so the
    // purge can only remove it while the identity still exposes the address.
    if (email !== null) await deps.repository.deleteEmailIndex(uid, email);
    await deps.repository.deleteNotifications(uid);
    await deps.repository.deleteAppliedMutations(uid);
  });
}

/**
 * Final stages: local purge, Auth deletion and a final best-effort local purge.
 * The first purge runs before `deleteUser` so local data cannot outlive the
 * session; a stale login surfaces as `REAUTH_REQUIRED`.
 */
export async function finishAccountDeletion(
  deps: AccountDeletionPurgeDeps,
  uid: string,
): Promise<void> {
  try {
    await runAccountDeletionStep("local-purge", () => deps.localState.purge(uid));
  } catch (error) {
    restoreLocalWrites(deps.localState, uid);
    throw error;
  }

  await runAccountDeletionStep("auth-delete", async () => {
    try {
      await deps.auth.deleteCurrentUser();
    } catch (error) {
      // The account survived, so its session must be able to write again.
      restoreLocalWrites(deps.localState, uid);

      if (isRequiresRecentLoginError(error)) {
        throw new AccountDeletionError("REAUTH_REQUIRED", "auth-delete", error);
      }

      throw error;
    }
  });

  try {
    await deps.localState.purge(uid);
  } catch {
    // The session is already gone; a failed second purge must not fail the flow.
  }
}
