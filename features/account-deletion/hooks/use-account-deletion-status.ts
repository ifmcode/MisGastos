import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { AccountDeletionError } from "@/features/account-deletion/services/account-deletion.errors";
import { getAccountDeletionService } from "@/features/account-deletion/services/account-deletion.factory";
import type {
  AccountDeletionBlocker,
  AccountDeletionIdentity,
  AccountDeletionStatus,
} from "@/features/account-deletion/types/account-deletion.types";
import { useSync } from "@/features/sync/providers/sync-context";
import { readSyncOverview } from "@/features/sync/services/sync-overview";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

export type AccountDeletionScreenStatus = "loading" | "error" | "ready";

/** Everything one check of the account returns; also used right before deleting. */
export interface AccountDeletionSnapshot {
  identity: AccountDeletionIdentity | null;
  status: AccountDeletionStatus | null;
  pendingCount: number;
  conflictCount: number;
}

export interface AccountDeletionStatusController {
  status: AccountDeletionScreenStatus;
  /** Already translated load failure; null while the check works. */
  errorMessage: string | null;
  identity: AccountDeletionIdentity | null;
  deletionStatus: AccountDeletionStatus | null;
  blockers: AccountDeletionBlocker[];
  pendingCount: number;
  conflictCount: number;
  retry: () => void;
  /** Re-reads identity, live status and the local counters. */
  reload: () => Promise<AccountDeletionSnapshot>;
}

/**
 * Live settled-balance check: identity + friend/group ledgers from the service
 * and the fresh local counters from the sync overview. It runs on focus and
 * again before the destructive call, never from a cached flag.
 */
export function useAccountDeletionStatus(): AccountDeletionStatusController {
  const { t, tr } = useScopedTranslation("account");
  const sync = useSync();
  const [status, setStatus] = useState<AccountDeletionScreenStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [identity, setIdentity] = useState<AccountDeletionIdentity | null>(
    null,
  );
  const [deletionStatus, setDeletionStatus] =
    useState<AccountDeletionStatus | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [conflictCount, setConflictCount] = useState(0);

  const reload = useCallback(async (): Promise<AccountDeletionSnapshot> => {
    const service = getAccountDeletionService();
    const current = service.getIdentity();

    if (!current) {
      const snapshot: AccountDeletionSnapshot = {
        identity: null,
        status: null,
        pendingCount: sync.pendingCount,
        conflictCount: sync.conflictCount,
      };
      setIdentity(null);
      setDeletionStatus(null);
      setPendingCount(snapshot.pendingCount);
      setConflictCount(snapshot.conflictCount);
      setStatus("error");
      setErrorMessage(t("errors.SIGN_IN_REQUIRED"));
      return snapshot;
    }

    try {
      const [overview, nextStatus] = await Promise.all([
        readSyncOverview(current.uid).catch(() => null),
        service.loadStatus(current.uid),
      ]);
      const snapshot: AccountDeletionSnapshot = {
        identity: current,
        status: nextStatus,
        pendingCount: overview?.pendingCount ?? sync.pendingCount,
        conflictCount: overview?.conflictCount ?? sync.conflictCount,
      };

      setIdentity(current);
      setDeletionStatus(nextStatus);
      setPendingCount(snapshot.pendingCount);
      setConflictCount(snapshot.conflictCount);
      setStatus("ready");
      setErrorMessage(null);
      return snapshot;
    } catch (error) {
      const code =
        error instanceof AccountDeletionError ? error.code : "LOAD_FAILED";
      const snapshot: AccountDeletionSnapshot = {
        identity: current,
        status: null,
        pendingCount: sync.pendingCount,
        conflictCount: sync.conflictCount,
      };

      setIdentity(current);
      setDeletionStatus(null);
      setStatus("error");
      setErrorMessage(tr(`errors.${code}`));
      return snapshot;
    }
  }, [sync.conflictCount, sync.pendingCount, t, tr]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const retry = useCallback(() => {
    setStatus("loading");
    setErrorMessage(null);
    void reload();
  }, [reload]);

  return {
    status,
    errorMessage,
    identity,
    deletionStatus,
    blockers: deletionStatus?.blockers ?? [],
    pendingCount,
    conflictCount,
    retry,
    reload,
  };
}
