import { useCallback } from "react";

import type {
  AccountDeletionIdentity,
  AccountDeletionOwnedGroup,
  AccountDeletionSuccessors,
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
import { useAccountDeletionSuccessors } from "./use-account-deletion-successors";

export type { ReauthMethod };

export interface AccountDeletionController {
  status: AccountDeletionScreenStatus;
  /** Already translated; a delete failure wins over a load failure. */
  errorMessage: string | null;
  identity: AccountDeletionIdentity | null;
  ownedGroups: AccountDeletionOwnedGroup[];
  successors: AccountDeletionSuccessors;
  setSuccessor: (groupId: string, uid: string) => void;
  groupsLoading: boolean;
  groupsError: string | null;
  retryGroups: () => void;
  allSuccessorsChosen: boolean;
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
 * Everything the account-deletion screen needs: the live check, the owned
 * groups and successors, the offline flag, the reauthentication choice and the
 * destructive call. Navigation only happens on success; failures stay here.
 */
export function useAccountDeletionScreen(): AccountDeletionController {
  const check = useAccountDeletionStatus();
  const { isOffline } = useNetworkStatus();
  const groups = useAccountDeletionSuccessors(check.identity?.uid);
  const reauth = useAccountDeletionReauth(check.identity?.providerIds ?? []);
  const submit = useAccountDeletionSubmit({
    reload: check.reload,
    reloadGroups: groups.reload,
    successors: groups.successors,
    isOffline,
    method: reauth.method,
    password: reauth.password,
  });

  const retry = useCallback(() => {
    submit.clearError();
    check.retry();
  }, [check, submit]);

  const groupsReady = !groups.loading && groups.error === null;
  const canDelete =
    !submit.deleting &&
    !submit.success &&
    reauth.methods.length > 0 &&
    !isOffline &&
    check.pendingCount === 0 &&
    check.conflictCount === 0 &&
    groupsReady &&
    groups.allSuccessorsChosen;

  return {
    status: check.status,
    errorMessage: submit.errorMessage ?? check.errorMessage,
    identity: check.identity,
    ownedGroups: groups.ownedGroups,
    successors: groups.successors,
    setSuccessor: groups.setSuccessor,
    groupsLoading: groups.loading,
    groupsError: groups.error,
    retryGroups: groups.reload,
    allSuccessorsChosen: groups.allSuccessorsChosen,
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
