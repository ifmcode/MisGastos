import type { Group } from "@/features/groups/types/group.types";

import type { IAccountDeletionAuthPort } from "../../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../../repositories/account-deletion.repository";
import type {
  AccountDeletionConnectivityPort,
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPendingState,
  AccountDeletionPushTokensPort,
} from "../account-deletion.deps";
import type { AccountDeletionIdentity } from "../../types/account-deletion.types";

export type CallLog = string[];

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

  deleteEmailIndex(uid: string, email: string): Promise<void> {
    return this.run("deleteEmailIndex", `${uid}:${email}`);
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

export class FakeAccountDeletionGroupsPort implements AccountDeletionGroupsPort {
  groups: Group[] = [];
  sequence: Group[][] = [];
  leaveFailure: Error | null = null;
  transferFailure: Error | null = null;

  constructor(private readonly calls: CallLog) {}

  async getGroups(uid: string): Promise<Group[]> {
    this.calls.push(`groups.getGroups:${uid}`);
    const next = this.sequence.shift();
    if (next) return next;

    return this.groups.filter((group) => group.memberIds.includes(uid));
  }

  async transferOwnershipForDeletion(
    uid: string,
    groupId: string,
    newOwnerId: string,
  ): Promise<Group> {
    this.calls.push(
      `groups.transferOwnershipForDeletion:${uid}:${groupId}:${newOwnerId}`,
    );
    if (this.transferFailure) throw this.transferFailure;

    const group = this.find(groupId);
    if (group.ownerId !== uid) throw new Error("not the owner");

    const updated: Group = {
      ...group,
      ownerId: newOwnerId,
      memberIds: [
        newOwnerId,
        ...group.memberIds.filter((memberId) => memberId !== newOwnerId),
      ],
    };
    this.replace(updated);

    return updated;
  }

  async leaveGroupForDeletion(uid: string, groupId: string): Promise<Group> {
    this.calls.push(`groups.leaveGroupForDeletion:${uid}:${groupId}`);
    if (this.leaveFailure) throw this.leaveFailure;

    const group = this.find(groupId);
    const updated: Group = {
      ...group,
      memberIds: group.memberIds.filter((memberId) => memberId !== uid),
    };
    this.replace(updated);

    return updated;
  }

  private find(groupId: string): Group {
    const group = this.groups.find((item) => item.id === groupId);
    if (!group) throw new Error("group not found");

    return group;
  }

  private replace(group: Group): void {
    this.groups = this.groups.map((item) =>
      item.id === group.id ? group : item,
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
