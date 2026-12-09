import type { Group } from "@/features/groups/types/group.types";

import type { IAccountDeletionRepository } from "../repositories/account-deletion.repository";
import type { AccountDeletionSuccessors } from "../types/account-deletion.types";
import type { AccountDeletionGroupsPort } from "./account-deletion.deps";
import { AccountDeletionError } from "./account-deletion.errors";
import { runAccountDeletionStep } from "./account-deletion.guards";
import { requireGroupSuccessor } from "./account-deletion.successors";

interface PurgeGroupDeps {
  repository: IAccountDeletionRepository;
  groups: AccountDeletionGroupsPort;
}

/**
 * One group membership: a sole-member owned group is deleted; an owned shared
 * group is transferred to the chosen successor and then left; any other member
 * just leaves. A retry after a successful transfer sees another owner and
 * skips the transfer, so every step is idempotent.
 */
export async function purgeGroupMembership(
  deps: PurgeGroupDeps,
  uid: string,
  group: Group,
  successors: AccountDeletionSuccessors,
): Promise<void> {
  const isOwner = group.ownerId === uid;

  if (isOwner && group.memberIds.length <= 1) {
    await runAccountDeletionStep("purge-group", () =>
      deps.repository.purgeSoleMemberGroup(group, uid),
    );
    return;
  }

  if (isOwner) {
    const successor = requireGroupSuccessor(group, successors);
    await runAccountDeletionStep("transfer-group", async () => {
      try {
        await deps.groups.transferOwnershipForDeletion(uid, group.id, successor);
      } catch (error) {
        throw mapStaleSuccessorError(error);
      }
    });
  }

  await runAccountDeletionStep("anonymize-activity", () =>
    deps.repository.anonymizeGroupActivity(group.id, uid),
  );
  await runAccountDeletionStep("leave-group", () =>
    deps.groups.leaveGroupForDeletion(uid, group.id),
  );
}

/** A group that changed mid-purge maps to the stable successor error. */
function mapStaleSuccessorError(error: unknown): unknown {
  const code =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown }).code
      : null;

  if (code === "NOT_GROUP_OWNER" || code === "INVALID_OWNERSHIP_TARGET") {
    return new AccountDeletionError("INVALID_SUCCESSOR", "transfer-group", error);
  }

  return error;
}
