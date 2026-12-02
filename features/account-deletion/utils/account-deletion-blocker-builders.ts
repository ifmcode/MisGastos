import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";
import type { Group } from "@/features/groups/types/group.types";
import type { Friend } from "@/features/friends/types/friend.types";

import type {
  AccountDeletionBlocker,
  AccountDeletionBlockerKind,
} from "../types/account-deletion.types";

/** One group with the live ledger the blocker needs. */
export interface AccountDeletionGroupSnapshot {
  group: Group;
  balances: GroupBalances;
}

function displayName(value: string | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function friendName(friend: Friend): string {
  return displayName(friend.displayName) || friend.email.trim() || friend.uid;
}



/** Every non-zero 1:1 friend balance, in every currency. */
export function buildFriendBlockers(
  friends: readonly Friend[],
): AccountDeletionBlocker[] {
  const blockers: AccountDeletionBlocker[] = [];

  for (const friend of friends) {
    for (const balance of friend.balances) {
      if (balance.netBalanceCents === 0) continue;

      blockers.push({
        kind: "friend",
        id: friend.uid,
        name: friendName(friend),
        currency: balance.currency,
        netCents: balance.netBalanceCents,
      });
    }
  }

  return blockers;
}

/**
 * Ownership blocker plus the viewer's non-zero net in the group. A debt between
 * two other members does not block this account: it is their own ledger and
 * leaving a settled member never changes it.
 */
export function buildGroupBlockers(
  viewerUid: string,
  snapshot: AccountDeletionGroupSnapshot,
): AccountDeletionBlocker[] {
  const { group, balances } = snapshot;
  const blockers: AccountDeletionBlocker[] = [];

  if (group.ownerId === viewerUid && group.memberIds.length > 1) {
    blockers.push({
      kind: "owned-group",
      id: group.id,
      name: group.name,
      currency: null,
      netCents: null,
    });
  }

  for (const currencyBalances of balances.currencies) {
    const viewerNet = currencyBalances.balances.find(
      (net) => net.userId === viewerUid,
    );

    if (!viewerNet || viewerNet.netCents === 0) continue;

    blockers.push({
      kind: "group",
      id: group.id,
      name: group.name,
      currency: currencyBalances.currency,
      netCents: viewerNet.netCents,
    });
  }

  return blockers;
}

/** Kind first, then the user-facing row fields, always in `en` collation. */
export function compareAccountDeletionBlockers(
  left: AccountDeletionBlocker,
  right: AccountDeletionBlocker,
): number {
  const kindOrder: Record<AccountDeletionBlockerKind, number> = {
    "owned-group": 0,
    group: 1,
    friend: 2,
  };
  const kind = kindOrder[left.kind] - kindOrder[right.kind];
  if (kind !== 0) return kind;

  const name = left.name.localeCompare(right.name, "en");
  if (name !== 0) return name;

  const currency = (left.currency ?? "").localeCompare(
    right.currency ?? "",
    "en",
  );
  if (currency !== 0) return currency;

  return left.id.localeCompare(right.id, "en");
}
