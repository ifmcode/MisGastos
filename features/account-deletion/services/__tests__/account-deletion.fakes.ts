import type { FriendsOverview } from "@/features/friends/types/friend.types";
import type { GroupBalances } from "@/features/group-expenses/types/group-balance.types";
import type { Group } from "@/features/groups/types/group.types";

import type { IAccountDeletionAuthPort } from "../../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../../repositories/account-deletion.repository";
import type {
  AccountDeletionConnectivityPort,
  AccountDeletionFriendsPort,
  AccountDeletionGroupExpensesPort,
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPendingState,
  AccountDeletionPushTokensPort,
} from "../account-deletion.deps";
import type { AccountDeletionIdentity } from "../../types/account-deletion.types";

export type CallLog = string[];

const EMPTY_OVERVIEW: FriendsOverview = {
  friends: [],
  incoming: [],
  outgoing: [],
};

export class FakeAccountDeletionRepository
  implements IAccountDeletionRepository
{
  readonly failures = new Map<string, unknown>();

  constructor(private readonly calls: CallLog) {}

  private async run(method: string, detail?: string): Promise<void> {
    this.calls.push(
      detail ? `repository.${method}:${detail}` : `repository.${method}`,
    );
    const failure = this.failures.get(method);
    if (failure) throw failure;
  }

  deleteFriendRequests(): Promise<void> {
    return this.run("deleteFriendRequests");
  }

  deleteReceivedGroupInvitations(): Promise<void> {
    return this.run("deleteReceivedGroupInvitations");
  }

  deleteGroupJoinRequests(): Promise<void> {
    return this.run("deleteGroupJoinRequests");
  }

  anonymizeGroupActivity(groupId: string): Promise<void> {
    return this.run("anonymizeGroupActivity", groupId);
  }

  unlinkRetainedSettlements(uid: string): Promise<void> {
    return this.run("unlinkRetainedSettlements", uid);
  }

  purgeSoleMemberGroup(group: Group, uid: string): Promise<void> {
    return this.run("purgeSoleMemberGroup", `${group.id}:${uid}`);
  }

  deleteTransactions(): Promise<void> {
    return this.run("deleteTransactions");
  }

  deleteTransfers(): Promise<void> {
    return this.run("deleteTransfers");
  }

  deleteWallets(): Promise<void> {
    return this.run("deleteWallets");
  }

  deleteCategories(): Promise<void> {
    return this.run("deleteCategories");
  }

  deleteNotifications(): Promise<void> {
    return this.run("deleteNotifications");
  }

  deleteUserDocuments(): Promise<void> {
    return this.run("deleteUserDocuments");
  }

  deletePublicProfile(): Promise<void> {
    return this.run("deletePublicProfile");
  }

  deleteAppliedMutations(): Promise<void> {
    return this.run("deleteAppliedMutations");
  }
}

export class FakeAccountDeletionAuth implements IAccountDeletionAuthPort {
  identity: AccountDeletionIdentity | null = {
    uid: "user-a",
    email: "a@example.com",
    providerIds: ["password"],
  };
  readonly failures = new Map<string, unknown>();

  constructor(private readonly calls: CallLog) {}

  getIdentity(): AccountDeletionIdentity | null {
    this.calls.push("auth.getIdentity");
    return this.identity;
  }

  async reauthenticateWithPassword(password: string): Promise<void> {
    this.calls.push("auth.reauthenticateWithPassword");
    mayFail(this.failures, "reauthenticateWithPassword");
    void password;
  }

  async reauthenticateWithGoogle(): Promise<void> {
    this.calls.push("auth.reauthenticateWithGoogle");
    mayFail(this.failures, "reauthenticateWithGoogle");
  }

  async deleteCurrentUser(): Promise<void> {
    this.calls.push("auth.deleteCurrentUser");
    mayFail(this.failures, "deleteCurrentUser");
  }
}

function mayFail(failures: Map<string, unknown>, key: string): void {
  const failure = failures.get(key);
  if (failure) throw failure;
}

export class FakeAccountDeletionFriendsPort
  implements AccountDeletionFriendsPort
{
  overview: FriendsOverview = EMPTY_OVERVIEW;
  failure: Error | null = null;

  constructor(private readonly calls: CallLog) {}

  async getOverview(uid: string): Promise<FriendsOverview> {
    this.calls.push(`friends.getOverview:${uid}`);
    if (this.failure) throw this.failure;
    return this.overview;
  }
}

export class FakeAccountDeletionGroupsPort implements AccountDeletionGroupsPort {
  groups: Group[] = [];
  sequence: Group[][] = [];
  leaveFailure: Error | null = null;

  constructor(private readonly calls: CallLog) {}

  async getGroups(uid: string): Promise<Group[]> {
    this.calls.push(`groups.getGroups:${uid}`);
    const next = this.sequence.shift();
    return next ?? this.groups;
  }

  async leaveGroupForDeletion(uid: string, groupId: string): Promise<Group> {
    this.calls.push(`groups.leaveGroupForDeletion:${uid}:${groupId}`);
    if (this.leaveFailure) throw this.leaveFailure;

    const group = this.groups.find((item) => item.id === groupId);
    if (!group) throw new Error("group not found");

    return {
      ...group,
      memberIds: group.memberIds.filter((memberId) => memberId !== uid),
    };
  }
}

export class FakeAccountDeletionGroupExpensesPort
  implements AccountDeletionGroupExpensesPort
{
  readonly balances = new Map<string, GroupBalances>();

  constructor(private readonly calls: CallLog) {}

  async getGroupBalances(
    uid: string,
    groupId: string,
  ): Promise<GroupBalances> {
    this.calls.push(`groupExpenses.getGroupBalances:${uid}:${groupId}`);
    return (
      this.balances.get(groupId) ?? {
        currencies: [],
        debts: [],
        simplifyDebts: true,
      }
    );
  }
}

export class FakeAccountDeletionConnectivityPort
  implements AccountDeletionConnectivityPort
{
  online = true;
  failure: Error | null = null;

  constructor(private readonly calls: CallLog) {}

  async isOnline(): Promise<boolean> {
    this.calls.push("connectivity.isOnline");
    if (this.failure) throw this.failure;
    return this.online;
  }
}

export class FakeAccountDeletionLocalStatePort
  implements AccountDeletionLocalStatePort
{
  pending: AccountDeletionPendingState = {
    pendingCount: 0,
    conflictCount: 0,
  };
  failures: Array<Error | null> = [];
  restoreFailure: Error | null = null;
  private purgeCallCount = 0;

  constructor(private readonly calls: CallLog) {}

  async readPending(): Promise<AccountDeletionPendingState> {
    this.calls.push("localState.readPending");
    return this.pending;
  }

  async purge(): Promise<void> {
    this.purgeCallCount += 1;
    this.calls.push(`localState.purge:${this.purgeCallCount}`);
    const failure = this.failures[this.purgeCallCount - 1];
    if (failure) throw failure;
  }

  restore(): void {
    this.calls.push("localState.restore");
    if (this.restoreFailure) throw this.restoreFailure;
  }
}

export class FakeAccountDeletionPushTokensPort
  implements AccountDeletionPushTokensPort
{
  failure: Error | null = null;

  constructor(private readonly calls: CallLog) {}

  async purge(): Promise<void> {
    this.calls.push("pushTokens.purge");
    if (this.failure) throw this.failure;
  }
}
