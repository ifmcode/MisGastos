import type { IAccountDeletionAuthPort } from "../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../repositories/account-deletion.repository";
import type {
  AccountDeletionCredentials,
  AccountDeletionIdentity,
  AccountDeletionStatus,
} from "../types/account-deletion.types";
import type {
  AccountDeletionConnectivityPort,
  AccountDeletionFriendsPort,
  AccountDeletionGroupExpensesPort,
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";
import { AccountDeletionError } from "./account-deletion.errors";
import {
  assertAccountDeletionSettled,
  requireAccountDeletionUid,
  runAccountDeletionStep,
} from "./account-deletion.guards";
import {
  finishAccountDeletion,
  purgeAccountData,
  type AccountDeletionPurgeDeps,
} from "./account-deletion.purge";
import { reauthenticateForDeletion } from "./account-deletion.reauth";
import { loadAccountDeletionStatus } from "./account-deletion.status";

/**
 * Account deletion use cases (TICKET-081). The service validates, derives the
 * settled status from live data and orchestrates the idempotent purge; the
 * repositories and ports own the I/O and the UI translates the stable codes.
 */
export class AccountDeletionService {
  constructor(
    private readonly repository: IAccountDeletionRepository,
    private readonly auth: IAccountDeletionAuthPort,
    private readonly friends: AccountDeletionFriendsPort,
    private readonly groups: AccountDeletionGroupsPort,
    private readonly groupExpenses: AccountDeletionGroupExpensesPort,
    private readonly connectivity: AccountDeletionConnectivityPort,
    private readonly localState: AccountDeletionLocalStatePort,
    private readonly pushTokens: AccountDeletionPushTokensPort,
  ) {}

  /** Identity the UI uses to offer password or Google reauthentication. */
  getIdentity(): AccountDeletionIdentity | null {
    return this.auth.getIdentity();
  }

  /** Live settled status; call again on focus and before the destructive step. */
  async loadStatus(uid: string): Promise<AccountDeletionStatus> {
    return loadAccountDeletionStatus(
      {
        friends: this.friends,
        groups: this.groups,
        groupExpenses: this.groupExpenses,
      },
      requireAccountDeletionUid(uid),
    );
  }

  async deleteAccount(credentials: AccountDeletionCredentials): Promise<void> {
    const identity = this.auth.getIdentity();
    if (!identity) throw new AccountDeletionError("SIGN_IN_REQUIRED");

    const uid = requireAccountDeletionUid(identity.uid);

    const online = await this.connectivity.isOnline().catch(() => false);
    if (!online) throw new AccountDeletionError("OFFLINE");

    const pending = await runAccountDeletionStep("pending-state", () =>
      this.localState.readPending(uid),
    );
    if (pending.pendingCount > 0 || pending.conflictCount > 0) {
      throw new AccountDeletionError("PENDING_CHANGES");
    }

    await reauthenticateForDeletion(this.auth, credentials);

    // Recomputed from live data immediately before deleting, never cached.
    const status = await runAccountDeletionStep("status", () =>
      this.loadStatus(uid),
    );
    assertAccountDeletionSettled(status);

    const deps = this.purgeDeps();
    await purgeAccountData(deps, uid);
    await finishAccountDeletion(deps, uid);
  }

  private purgeDeps(): AccountDeletionPurgeDeps {
    return {
      repository: this.repository,
      groups: this.groups,
      pushTokens: this.pushTokens,
      localState: this.localState,
      auth: this.auth,
    };
  }
}
