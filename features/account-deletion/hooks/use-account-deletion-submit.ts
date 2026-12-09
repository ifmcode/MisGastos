import { useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { AccountDeletionError } from "@/features/account-deletion/services/account-deletion.errors";
import { getAccountDeletionService } from "@/features/account-deletion/services/account-deletion.factory";
import type { AccountDeletionSuccessors } from "@/features/account-deletion/types/account-deletion.types";
import {
  useConfirmDialog,
  type UseConfirmDialogResult,
} from "@/shared/hooks/use-confirm-dialog";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { AccountDeletionSnapshot } from "./use-account-deletion-status";
import { buildCredentials, type ReauthMethod } from "./use-account-deletion-reauth";

/** Time the success card stays visible before the login redirect. */
export const SUCCESS_REDIRECT_MS = 1_500;

export interface AccountDeletionSubmitInput {
  /** Fresh identity, live status and counters; it re-runs before deleting. */
  reload: () => Promise<AccountDeletionSnapshot>;
  /** Re-reads the owned groups after a stale successor is rejected. */
  reloadGroups: () => Promise<void>;
  successors: AccountDeletionSuccessors;
  isOffline: boolean;
  method: ReauthMethod | null;
  password: string;
}

export interface AccountDeletionSubmitController {
  deleting: boolean;
  success: boolean;
  /** Already translated failure of the destructive call. */
  errorMessage: string | null;
  confirm: UseConfirmDialogResult;
  requestDelete: () => void;
  confirmDelete: () => void;
  clearError: () => void;
}

/**
 * The destructive part of the screen. It re-reads the preconditions right
 * before the call, passes the chosen successors and stays on the screen on
 * every failure so the user keeps the full context.
 */
export function useAccountDeletionSubmit({
  reload,
  reloadGroups,
  successors,
  isOffline,
  method,
  password,
}: AccountDeletionSubmitInput): AccountDeletionSubmitController {
  const router = useRouter();
  const { t, tr } = useScopedTranslation("account");
  const confirm = useConfirmDialog();
  const { open } = confirm;
  const [deleting, setDeleting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const busyRef = useRef(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    [],
  );

  const clearError = useCallback(() => setErrorMessage(null), []);

  const confirmDelete = useCallback(() => {
    void (async () => {
      if (busyRef.current) return;

      busyRef.current = true;
      setDeleting(true);
      setErrorMessage(null);

      try {
        const latest = await reload();

        if (!latest.identity) {
          setErrorMessage(t("errors.SIGN_IN_REQUIRED"));
          return;
        }
        if (isOffline) {
          setErrorMessage(t("errors.OFFLINE"));
          return;
        }
        if (!latest.status) {
          setErrorMessage(t("errors.LOAD_FAILED"));
          return;
        }
        if (latest.pendingCount > 0 || latest.conflictCount > 0) {
          setErrorMessage(t("errors.PENDING_CHANGES"));
          return;
        }

        const credentials = buildCredentials(method, password);
        if (!credentials) {
          setErrorMessage(t("errors.REAUTH_REQUIRED"));
          return;
        }

        await getAccountDeletionService().deleteAccount(credentials, {
          successors,
        });
        setSuccess(true);
        redirectTimer.current = setTimeout(() => {
          router.replace("/login" as Href);
        }, SUCCESS_REDIRECT_MS);
      } catch (error) {
        const code =
          error instanceof AccountDeletionError ? error.code : "DELETE_FAILED";

        if (code === "INVALID_SUCCESSOR") {
          await reloadGroups().catch(() => undefined);
        }

        setErrorMessage(tr(`errors.${code}`));
      } finally {
        busyRef.current = false;
        setDeleting(false);
      }
    })();
  }, [isOffline, method, password, reload, reloadGroups, router, successors, t, tr]);

  const requestDelete = useCallback(() => {
    open({
      title: t("confirm.title"),
      message: t("confirm.message"),
      confirmLabel: t("confirm.confirm"),
      cancelLabel: t("confirm.cancel"),
      onConfirm: confirmDelete,
    });
  }, [confirmDelete, open, t]);

  return {
    deleting,
    success,
    errorMessage,
    confirm,
    requestDelete,
    confirmDelete,
    clearError,
  };
}
