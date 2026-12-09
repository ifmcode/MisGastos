import { useTranslation } from "react-i18next";

import { centsToAmount } from "@/features/friends/utils/friend-balance";
import type { Friend } from "@/features/friends/types/friend.types";
import type { Settlement } from "@/features/settlements/types/settlement.types";
import { getSharedExpenseParticipantName } from "@/features/shared-expenses/utils/shared-expense-friends";
import { TimelineRow } from "@/shared/components/molecules/timeline-row";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { joinMetaParts } from "@/shared/utils/join-meta";

import type { FriendTimelineEntry } from "../utils/friend-timeline";

export interface FriendTimelineSettlementRowProps {
  entry: Extract<FriendTimelineEntry, { kind: "settlement" }>;
  friends: readonly Friend[];
  viewerUid: string;
  onOpen: (settlement: Settlement) => void;
}

/**
 * Settlement row: the payment sentence as the title, the stored note as the
 * meta and no right-side amount because the sentence already carries it.
 */
export function FriendTimelineSettlementRow({
  entry,
  friends,
  viewerUid,
  onOpen,
}: FriendTimelineSettlementRowProps) {
  const theme = useFormTheme();
  const locale = useAppLocale();
  const { t } = useTranslation(["settlements", "friends"]);
  const { t: tShared } = useTranslation("sharedExpenses");
  const { settlement } = entry;

  const friendUid =
    settlement.participantIds.find((uid) => uid !== viewerUid) ?? "";
  const friendName = getSharedExpenseParticipantName(
    friends,
    friendUid,
    tShared("friendFallback"),
    t("friends:friends.deletedUser"),
  );
  const amount = locale.formatCurrency(
    centsToAmount(settlement.amountCents),
    settlement.currency,
  );
  const title = settlement.writeOff
    ? t("writeOff.stateTitle", { name: friendName, amount })
    : settlement.fromUserId === viewerUid
      ? t("message.youPaid", { amount, name: friendName })
      : t("message.youReceived", { amount, name: friendName });
  const note = settlement.writeOff ? "" : settlement.note.trim();
  const meta = settlement.writeOff ? t("writeOff.stateMeta") : note;
  const date = locale.formatDate(settlement.date);
  const accessibilityLabel = joinMetaParts([date, title, meta]);

  return (
    <TimelineRow
      date={settlement.date}
      icon={settlement.writeOff ? "checkmark-done-outline" : "cash-outline"}
      iconColor={theme.success}
      iconBackground={theme.successSurface}
      title={title}
      meta={meta.length > 0 ? meta : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={t("message.openHint")}
      onPress={() => onOpen(settlement)}
    />
  );
}
