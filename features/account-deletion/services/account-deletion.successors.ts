import type { Group } from "@/features/groups/types/group.types";

import type { AccountDeletionSuccessors } from "../types/account-deletion.types";
import { AccountDeletionError } from "./account-deletion.errors";

/**
 * Reads the chosen successor of one owned group and validates it against the
 * live member list. A missing or blank choice is `SUCCESSOR_REQUIRED`; a stale
 * or self choice is `INVALID_SUCCESSOR`, so the screen can reload the groups.
 */
export function requireGroupSuccessor(
  group: Group,
  successors: AccountDeletionSuccessors,
): string {
  const raw: unknown = successors[group.id];
  const successor = typeof raw === "string" ? raw.trim() : "";

  if (successor.length === 0) {
    throw new AccountDeletionError("SUCCESSOR_REQUIRED", "successors");
  }
  if (successor === group.ownerId || !group.memberIds.includes(successor)) {
    throw new AccountDeletionError("INVALID_SUCCESSOR", "successors");
  }

  return successor;
}

/**
 * Every owned group with more than one member needs a successor before the
 * purge touches anything. A sole-member group is deleted with the account, and
 * a group the account does not own is left without a successor.
 */
export function assertAccountDeletionSuccessors(
  groups: readonly Group[],
  uid: string,
  successors: AccountDeletionSuccessors,
): void {
  for (const group of groups) {
    if (group.ownerId !== uid || group.memberIds.length <= 1) continue;

    requireGroupSuccessor(group, successors);
  }
}
