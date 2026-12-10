import type { IAccountDeletionAuthPort } from "../repositories/account-deletion-auth.port";
import type { IAccountDeletionRepository } from "../repositories/account-deletion.repository";
import type {
  AccountDeletionCredentials,
  AccountDeletionIdentity,
  AccountDeletionOptions,
  AccountDeletionStatus,
  AccountDeletionSuccessors,
} from "../types/account-deletion.types";
import type {
  AccountDeletionConnectivityPort,
  AccountDeletionGroupsPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";
import { AccountDeletionError } from "./account-deletion.errors";
import {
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
import { assertAccountDeletionSuccessors } from "./account-deletion.successors";

/**
 * Account deletion use cases (TICKET-081, TICKET-087). The service validates the
 * technical preconditions and the chosen successors, then orchestrates the
 * idempotent purge; the repositories and ports own the I/O and the UI
 * translates the stable codes. A settled ledger is no longer a precondition.
 */
export class AccountDeletionService {
  constructor(
    private readonly repository: IAccountDeletionRepository,
    private readonly auth: IAccountDeletionAuthPort,
    private readonly groups: AccountDeletionGroupsPort,
    private readonly connectivity: AccountDeletionConnectivityPort,
    private readonly localState: AccountDeletionLocalStatePort,
    private readonly pushTokens: AccountDeletionPushTokensPort,
  ) {}

  /** Identity the UI uses to offer password or Google reauthentication. */
  getIdentity(): AccountDeletionIdentity | null {
    return this.auth.getIdentity();
  }

  /** Legacy always-ready status; call again on focus before the destructive step. */
  async loadStatus(uid: string): Promise<AccountDeletionStatus> {
    requireAccountDeletionUid(uid);
    return loadAccountDeletionStatus();
  }

  /**
   * Destructive use case. `options.successors` maps each owned shared group to
   * the member that receives the ownership before the account leaves.
   */
  async deleteAccount(
    credentials: AccountDeletionCredentials,
    options: AccountDeletionOptions = {},
  ): Promise<void> {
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

    const successors: AccountDeletionSuccessors = options.successors ?? {};
    // Re-read the owned groups right before the purge, never a cached choice.
    await runAccountDeletionStep("successors", async () => {
      const groups = await this.groups.getGroups(uid);
      assertAccountDeletionSuccessors(groups, uid, successors);
    });

    const deps = this.purgeDeps();
    await purgeAccountData(deps, uid, identity.email, successors);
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
