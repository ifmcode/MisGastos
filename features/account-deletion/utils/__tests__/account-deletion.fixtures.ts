import type { Friend } from "@/features/friends/types/friend.types";
import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";
import type { Group } from "@/features/groups/types/group.types";

import type { AccountDeletionGroupSnapshot } from "../account-deletion-blockers";

export const NOW = "2026-11-30T10:00:00.000Z";
export const VIEWER = "user-viewer";

export function buildFriend(overrides: Partial<Friend> = {}): Friend {
  return {
    uid: "friend-1",
    displayName: "Ana",
    email: "ana@example.com",
    balances: [],
    since: NOW,
    ...overrides,
  };
}

export function buildGroup(overrides: Partial<Group> = {}): Group {
  const ownerId = overrides.ownerId ?? VIEWER;

  return {
    id: `${ownerId}__group-1`,
    ownerId,
    createdBy: ownerId,
    memberIds: [ownerId],
    name: "Viaje",
    description: null,
    defaultCurrency: "EUR",
    joinCode: "ABCD2345",
    simplifyDebts: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function buildBalances(
  currencies: GroupBalances["currencies"] = [],
): GroupBalances {
  return { currencies, debts: [], simplifyDebts: true };
}

export function buildSnapshot(
  overrides: Partial<AccountDeletionGroupSnapshot> = {},
): AccountDeletionGroupSnapshot {
  return {
    group: buildGroup(),
    balances: buildBalances(),
    ...overrides,
  };
}
