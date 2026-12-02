import { buildAccountDeletionBlockers } from "../utils/account-deletion-blockers";
import type { AccountDeletionStatus } from "../types/account-deletion.types";
import type {
  AccountDeletionFriendsPort,
  AccountDeletionGroupExpensesPort,
  AccountDeletionGroupsPort,
} from "./account-deletion.deps";

export interface AccountDeletionStatusDeps {
  friends: AccountDeletionFriendsPort;
  groups: AccountDeletionGroupsPort;
  groupExpenses: AccountDeletionGroupExpensesPort;
}

/**
 * Derives the status from live data: the friend overview plus every group the
 * account belongs to, with its member profiles and per-currency ledger. No
 * cached flag is read, so the caller must invoke it again right before the
 * destructive call.
 */
export async function loadAccountDeletionStatus(
  deps: AccountDeletionStatusDeps,
  uid: string,
): Promise<AccountDeletionStatus> {
  const [overview, groups] = await Promise.all([
    deps.friends.getOverview(uid),
    deps.groups.getGroups(uid),
  ]);
  const snapshots = await Promise.all(
    groups.map(async (group) => ({
      group,
      balances: await deps.groupExpenses.getGroupBalances(uid, group.id),
    })),
  );

  return buildAccountDeletionBlockers({
    viewerUid: uid,
    friends: overview.friends,
    groups: snapshots,
  });
}
