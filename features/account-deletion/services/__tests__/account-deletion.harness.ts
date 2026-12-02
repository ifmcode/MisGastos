import type { Friend } from "@/features/friends/types/friend.types";
import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";
import type { Group } from "@/features/groups/types/group.types";

import { AccountDeletionService } from "../account-deletion.service";
import {
  FakeAccountDeletionAuth,
  FakeAccountDeletionConnectivityPort,
  FakeAccountDeletionFriendsPort,
  FakeAccountDeletionGroupExpensesPort,
  FakeAccountDeletionGroupsPort,
  FakeAccountDeletionLocalStatePort,
  FakeAccountDeletionPushTokensPort,
  FakeAccountDeletionRepository,
  type CallLog,
} from "./account-deletion.fakes";

const NOW = "2026-11-30T10:00:00.000Z";

export interface AccountDeletionHarness {
  calls: CallLog;
  repository: FakeAccountDeletionRepository;
  auth: FakeAccountDeletionAuth;
  friends: FakeAccountDeletionFriendsPort;
  groups: FakeAccountDeletionGroupsPort;
  groupExpenses: FakeAccountDeletionGroupExpensesPort;
  connectivity: FakeAccountDeletionConnectivityPort;
  localState: FakeAccountDeletionLocalStatePort;
  pushTokens: FakeAccountDeletionPushTokensPort;
  service: AccountDeletionService;
}

/** Service wired to in-memory fakes, with one shared call log. */
export function createAccountDeletionHarness(): AccountDeletionHarness {
  const calls: CallLog = [];
  const repository = new FakeAccountDeletionRepository(calls);
  const auth = new FakeAccountDeletionAuth(calls);
  const friends = new FakeAccountDeletionFriendsPort(calls);
  const groups = new FakeAccountDeletionGroupsPort(calls);
  const groupExpenses = new FakeAccountDeletionGroupExpensesPort(calls);
  const connectivity = new FakeAccountDeletionConnectivityPort(calls);
  const localState = new FakeAccountDeletionLocalStatePort(calls);
  const pushTokens = new FakeAccountDeletionPushTokensPort(calls);

  return {
    calls,
    repository,
    auth,
    friends,
    groups,
    groupExpenses,
    connectivity,
    localState,
    pushTokens,
    service: new AccountDeletionService(
      repository,
      auth,
      friends,
      groups,
      groupExpenses,
      connectivity,
      localState,
      pushTokens,
    ),
  };
}

/** A group with a deterministic id, owner-first members and no join code. */
export function buildGroup(overrides: Partial<Group> = {}): Group {
  const ownerId = overrides.ownerId ?? "user-a";

  return {
    id: `${ownerId}__group-1`,
    ownerId,
    createdBy: ownerId,
    memberIds: [ownerId],
    name: "Viaje",
    description: null,
    defaultCurrency: "EUR",
    joinCode: null,
    simplifyDebts: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/** One owned sole-member group plus one shared group owned by another user. */
export function seedAccountDeletionGroups(
  harness: AccountDeletionHarness,
): { own: string; shared: string } {  const own = buildGroup({ id: "user-a__own" });
  const shared = buildGroup({
    id: "user-b__shared",
    ownerId: "user-b",
    createdBy: "user-b",
    memberIds: ["user-b", "user-a"],
  });
  harness.groups.groups = [own, shared];

  return { own: own.id, shared: shared.id };
}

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

/** One group owned by another user, with the given live per-currency ledger. */
export function seedSharedGroupBalances(
  harness: AccountDeletionHarness,
  balances: GroupBalances,
): string {
  const group = buildGroup({
    ownerId: "user-b",
    memberIds: ["user-b", "user-a"],
  });
  harness.groups.groups = [group];
  harness.groupExpenses.balances.set(group.id, balances);

  return group.id;
}
