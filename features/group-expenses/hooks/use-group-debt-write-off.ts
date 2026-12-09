import { useCallback, useState } from "react";

import {
  useConfirmDialog,
  type UseConfirmDialogResult,
} from "@/shared/hooks/use-confirm-dialog";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { getGroupSettlementErrorCode } from "../services/group-settlement.errors";
import type { GroupDebtWriteOffRequest } from "../types/group-debt-action.types";
import { getGroupDebtCounterpartyUid } from "../utils/group-debt-actions";
import { getGroupSettlementErrorCopyKey } from "../utils/group-settlement-error-copy";
import { useGroupSettlementsService } from "./use-group-settlements-service";

export interface GroupDebtWriteOffController {
  /** True while the write-off request is in flight. */
  busy: boolean;
  /** Translated stable code of the last failure. */
  error: string | null;
  request: (request: GroupDebtWriteOffRequest) => void;
  confirm: UseConfirmDialogResult;
}

export interface UseGroupDebtWriteOffOptions {
  groupId: string;
  viewerUid: string;
  /** Reloads the group detail and its settlement-aware balances. */
  onChanged: () => void;
}

/**
 * TICKET-087: closes an orphan group debt whose counterparty is no longer a
 * member. The service derives the direction and the full amount from the stored
 * pair ledger; this hook confirms, translates the stable code and refreshes.
 */
export function useGroupDebtWriteOff({
  groupId,
  viewerUid,
  onChanged,
}: UseGroupDebtWriteOffOptions): GroupDebtWriteOffController {
  const service = useGroupSettlementsService();
  const { t, tr } = useScopedTranslation("groupExpenses");
  const confirm = useConfirmDialog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { open } = confirm;

  const writeOff = useCallback(
    async (request: GroupDebtWriteOffRequest) => {
      const counterparty = getGroupDebtCounterpartyUid(
        request.debt,
        viewerUid,
      );
      if (!groupId || !viewerUid || !counterparty) return;

      setBusy(true);
      setError(null);

      try {
        await service.writeOffGroupSettlement(
          viewerUid,
          groupId,
          counterparty,
          request.debt.currency,
        );
        onChanged();
      } catch (writeError: unknown) {
        const code = getGroupSettlementErrorCode(writeError, "SAVE_FAILED");
        setError(tr(`errors.${getGroupSettlementErrorCopyKey(code)}`));
      } finally {
        setBusy(false);
      }
    },
    [groupId, onChanged, service, tr, viewerUid],
  );

  const request = useCallback(
    (writeRequest: GroupDebtWriteOffRequest) => {
      if (!groupId || !viewerUid) return;

      open({
        title: t("writeOff.dialogTitle"),
        message: t("writeOff.dialogMessage", {
          amount: writeRequest.amountLabel,
          name: writeRequest.counterpartyName,
        }),
        confirmLabel: t("writeOff.dialogConfirm"),
        cancelLabel: t("writeOff.dialogCancel"),
        onConfirm: () => {
          void writeOff(writeRequest);
        },
      });
    },
    [groupId, open, t, viewerUid, writeOff],
  );

  return { busy, error, request, confirm };
}
