import type { Group } from "@/features/groups/types/group.types";

import type { IAccountDeletionAuthPort } from "../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../repositories/account-deletion.repository";
import type {
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";
import { AccountDeletionError } from "./account-deletion.errors";
import { runAccountDeletionStep } from "./account-deletion.guards";
import { purgePushToken, restoreLocalWrites } from "./account-deletion.purge.helpers";
import { isRequiresRecentLoginError } from "./account-deletion.reauth";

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
 * retry; every operation is idempotent.
 */
export async function purgeAccountData(
  deps: AccountDeletionPurgeDeps,
  uid: string,
): Promise<void> {
  await purgePushToken(deps.pushTokens, uid);

  await runAccountDeletionStep("pending-requests", async () => {
    await deps.repository.deleteFriendRequests(uid);
    await deps.repository.deleteReceivedGroupInvitations(uid);
    await deps.repository.deleteGroupJoinRequests(uid);
  });

  await runAccountDeletionStep("groups", async () => {
    const groups = await deps.groups.getGroups(uid);
    // Defensive re-check before touching any retained row.
    if (
      groups.some(
        (group) => group.ownerId === uid && group.memberIds.length > 1,
      )
    ) {
      throw new AccountDeletionError("OWNED_GROUP", "groups");
    }

    // Clear the receiver link of every retained settlement before the linked
    // incomes are deleted. The query is participant-scoped, so it also covers
    // groups the account left before deleting.
    await deps.repository.unlinkRetainedSettlements(uid);

    for (const group of groups) {
      await purgeGroupMembership(deps, uid, group);
    }
  });

  await runAccountDeletionStep("personal-data", async () => {
    await deps.repository.deleteTransactions(uid);
    await deps.repository.deleteTransfers(uid);
    await deps.repository.deleteWallets(uid);
    await deps.repository.deleteCategories(uid);
    await deps.repository.deleteUserDocuments(uid);
    await deps.repository.deletePublicProfile(uid);
    await deps.repository.deleteNotifications(uid);
    await deps.repository.deleteAppliedMutations(uid);
  });
}

async function purgeGroupMembership(
  deps: AccountDeletionPurgeDeps,
  uid: string,
  group: Group,
): Promise<void> {
  const isOwner = group.ownerId === uid;

  if (isOwner) {
    await runAccountDeletionStep("purge-group", () =>
      deps.repository.purgeSoleMemberGroup(group, uid),
    );
    return;
  }

  await runAccountDeletionStep("anonymize-activity", () =>
    deps.repository.anonymizeGroupActivity(group.id, uid),
  );
  await runAccountDeletionStep("leave-group", () =>
    deps.groups.leaveGroupForDeletion(uid, group.id),
  );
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
