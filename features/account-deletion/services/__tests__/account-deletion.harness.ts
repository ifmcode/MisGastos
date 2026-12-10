import type { Group } from "@/features/groups/types/group.types";

import { AccountDeletionService } from "../account-deletion.service";
import {
  FakeAccountDeletionAuth,
  FakeAccountDeletionConnectivityPort,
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
  groups: FakeAccountDeletionGroupsPort;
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
  const groups = new FakeAccountDeletionGroupsPort(calls);
  const connectivity = new FakeAccountDeletionConnectivityPort(calls);
  const localState = new FakeAccountDeletionLocalStatePort(calls);
  const pushTokens = new FakeAccountDeletionPushTokensPort(calls);

  return {
    calls,
    repository,
    auth,
    groups,
    connectivity,
    localState,
    pushTokens,
    service: new AccountDeletionService(
      repository,
      auth,
      groups,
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
    memberNames: {},
    simplifyDebts: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/** One owned sole-member group plus one shared group owned by another user. */
export function seedAccountDeletionGroups(
  harness: AccountDeletionHarness,
): { own: string; shared: string } {
  const own = buildGroup({ id: "user-a__own" });
  const shared = buildGroup({
    id: "user-b__shared",
    ownerId: "user-b",
    createdBy: "user-b",
    memberIds: ["user-b", "user-a"],
  });
  harness.groups.groups = [own, shared];

  return { own: own.id, shared: shared.id };
}

/** One group owned by the deleting account with another active member. */
export function seedOwnedSharedGroup(
  harness: AccountDeletionHarness,
  overrides: Partial<Group> = {},
): string {
  const group = buildGroup({
    id: "user-a__owned-shared",
    memberIds: ["user-a", "user-b"],
    ...overrides,
  });
  harness.groups.groups = [group];

  return group.id;
}
