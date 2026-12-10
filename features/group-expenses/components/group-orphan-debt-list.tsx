import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import type { GroupMember } from "@/features/groups/types/group.types";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { groupSettlementsStyles as styles } from "../styles/group-settlements.styles";
import type { GroupDebt } from "../types/group-balance.types";
import type { GroupDebtWriteOffRequest } from "../types/group-debt-action.types";
import { getGroupOrphanDebtKey } from "../utils/group-orphan-debts";
import { GroupDebtRow } from "./group-debt-row";

export interface GroupOrphanDebtListProps {
  /** Direct debts of the viewer whose counterparty is no longer a member. */
  debts: readonly GroupDebt[];
  members: readonly GroupMember[];
  /** TICKET-092: retained names for former and deleted members. */
  preservedNames?: Readonly<Record<string, string>>;
  viewerUid: string;
  /** True while a write-off of this section is in flight. */
  writeOffBusy: boolean;
  /** Kept for the row contract; orphan rows only expose the write-off. */
  onSettle: (debt: GroupDebt) => void;
  onWriteOff: (request: GroupDebtWriteOffRequest) => void;
}

/**
 * TICKET-087 B1: direct debts whose counterparty left the group. They live in
 * their own section because the simplified list may reroute or hide the stored
 * edge that the write-off has to close.
 */
export function GroupOrphanDebtList({
  debts,
  members,
  preservedNames,
  viewerUid,
  writeOffBusy,
  onSettle,
  onWriteOff,
}: GroupOrphanDebtListProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("groups");

  if (debts.length === 0) return null;

  return (
    <View style={styles.orphanSection}>
      <ThemedText type="defaultSemiBold" accessibilityRole="header">
        {t("settleStep.orphanTitle")}
      </ThemedText>
      <ThemedText style={[styles.stepEmpty, { color: theme.muted }]}>
        {t("settleStep.orphanMessage")}
      </ThemedText>

      <View
        accessibilityRole="list"
        accessibilityLabel={t("settleStep.orphanListAccessibility")}
        style={styles.stepList}
      >
        {debts.map((debt) => (
          <GroupDebtRow
            key={getGroupOrphanDebtKey(debt)}
            debt={debt}
            members={members}
            preservedNames={preservedNames}
            viewerUid={viewerUid}
            writeOffBusy={writeOffBusy}
            onSettle={onSettle}
            onWriteOff={onWriteOff}
          />
        ))}
      </View>
    </View>
  );
}
