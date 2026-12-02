import { useCallback } from "react";

import type {
  AccountDeletionBlocker,
  AccountDeletionIdentity,
  AccountDeletionStatus,
} from "@/features/account-deletion/types/account-deletion.types";
import type { UseConfirmDialogResult } from "@/shared/hooks/use-confirm-dialog";
import { useNetworkStatus } from "@/shared/hooks/use-network-status";

import {
  useAccountDeletionStatus,
  type AccountDeletionScreenStatus,
} from "./use-account-deletion-status";
import {
  useAccountDeletionReauth,
  type ReauthMethod,
} from "./use-account-deletion-reauth";
import { useAccountDeletionSubmit } from "./use-account-deletion-submit";

export type { ReauthMethod };

export interface AccountDeletionController {
  status: AccountDeletionScreenStatus;
  /** Already translated; a delete failure wins over a load failure. */
  errorMessage: string | null;
  identity: AccountDeletionIdentity | null;
  deletionStatus: AccountDeletionStatus | null;
  blockers: AccountDeletionBlocker[];
  pendingCount: number;
  conflictCount: number;
  isOffline: boolean;
  reauthMethods: ReauthMethod[];
  reauthMethod: ReauthMethod | null;
  selectReauthMethod: (method: ReauthMethod) => void;
  password: string;
  setPassword: (value: string) => void;
  deleting: boolean;
  success: boolean;
  canDelete: boolean;
  retry: () => void;
  requestDelete: () => void;
  confirmDelete: () => void;
  confirm: UseConfirmDialogResult;
}

/**
 * Everything the account-deletion screen needs: the live check, the offline
 * flag, the reauthentication choice and the destructive call. Navigation only
 * happens on success; failures stay on this screen.
 */
export function useAccountDeletionScreen(): AccountDeletionController {
  const check = useAccountDeletionStatus();
  const { isOffline } = useNetworkStatus();
  const reauth = useAccountDeletionReauth(check.identity?.providerIds ?? []);
  const submit = useAccountDeletionSubmit({
    reload: check.reload,
    isOffline,
    method: reauth.method,
    password: reauth.password,
  });

  const retry = useCallback(() => {
    submit.clearError();
    check.retry();
  }, [check, submit]);

  const canDelete =
    !submit.deleting &&
    !submit.success &&
    check.deletionStatus?.settled === true &&
    reauth.methods.length > 0 &&
    !isOffline &&
    check.pendingCount === 0 &&
    check.conflictCount === 0;

  return {
    status: check.status,
    errorMessage: submit.errorMessage ?? check.errorMessage,
    identity: check.identity,
    deletionStatus: check.deletionStatus,
    blockers: check.blockers,
    pendingCount: check.pendingCount,
    conflictCount: check.conflictCount,
    isOffline,
    reauthMethods: reauth.methods,
    reauthMethod: reauth.method,
    selectReauthMethod: reauth.selectMethod,
    password: reauth.password,
    setPassword: reauth.setPassword,
    deleting: submit.deleting,
    success: submit.success,
    canDelete,
    retry,
    requestDelete: submit.requestDelete,
    confirmDelete: submit.confirmDelete,
    confirm: submit.confirm,
  };
}
