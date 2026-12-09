import { useCallback, useState } from "react";

import { useSettlementsService } from "@/features/settlements/hooks/use-settlements-service";
import { getSettlementErrorCode } from "@/features/settlements/services/settlement.errors";
import type { CurrencyCode } from "@/shared/constants/currencies";
import {
  useConfirmDialog,
  type UseConfirmDialogResult,
} from "@/shared/hooks/use-confirm-dialog";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

/** One per-currency debt the section asks to close. */
export interface FriendWriteOffRequest {
  currency: CurrencyCode;
  /** Already formatted debt, used by the confirmation message. */
  amountLabel: string;
}

export interface FriendWriteOffController {
  /** Currency with a write-off in flight, or null. */
  busyCurrency: CurrencyCode | null;
  /** Translated stable code of the last failure. */
  error: string | null;
  request: (request: FriendWriteOffRequest) => void;
  confirm: UseConfirmDialogResult;
}

export interface UseFriendWriteOffOptions {
  viewerUid: string | undefined;
  friendUid: string;
  /** Reloads the overview balances and the pair timeline after success. */
  onChanged: () => void | Promise<void>;
}

/**
 * TICKET-087: closes an orphan 1:1 debt whose counterparty was deleted. The
 * service owns the direction, the full amount and the guards; this hook only
 * confirms the explicit action, translates the stable code and refreshes.
 */
export function useFriendWriteOff({
  viewerUid,
  friendUid,
  onChanged,
}: UseFriendWriteOffOptions): FriendWriteOffController {
  const service = useSettlementsService();
  const { t, tr } = useScopedTranslation(["settlements", "friends"]);
  const confirm = useConfirmDialog();
  const [busyCurrency, setBusyCurrency] = useState<CurrencyCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { open } = confirm;

  const writeOff = useCallback(
    async (request: FriendWriteOffRequest) => {
      if (!viewerUid || !friendUid) return;

      setBusyCurrency(request.currency);
      setError(null);

      try {
        await service.writeOffSettlement(
          viewerUid,
          friendUid,
          request.currency,
        );
        await onChanged();
      } catch (writeError: unknown) {
        const code = getSettlementErrorCode(writeError, "SAVE_FAILED");
        setError(tr(`errors.${code}`));
      } finally {
        setBusyCurrency(null);
      }
    },
    [friendUid, onChanged, service, tr, viewerUid],
  );

  const request = useCallback(
    (writeRequest: FriendWriteOffRequest) => {
      if (!viewerUid || !friendUid) return;

      open({
        title: t("writeOff.dialogTitle"),
        message: t("writeOff.dialogMessage", {
          amount: writeRequest.amountLabel,
          name: t("friends:friends.deletedUser"),
        }),
        confirmLabel: t("writeOff.dialogConfirm"),
        cancelLabel: t("writeOff.dialogCancel"),
        onConfirm: () => {
          void writeOff(writeRequest);
        },
      });
    },
    [friendUid, open, t, viewerUid, writeOff],
  );

  return { busyCurrency, error, request, confirm };
}
