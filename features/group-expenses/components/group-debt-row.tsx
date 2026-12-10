import { ActivityIndicator, Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { centsToAmount } from "@/features/friends/utils/friend-balance";
import type { GroupMember } from "@/features/groups/types/group.types";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { groupBalancesStyles as styles } from "../styles/group-balances.styles";
import { groupExpensesStyles } from "../styles/group-expenses.styles";
import type { GroupDebt } from "../types/group-balance.types";
import type { GroupDebtWriteOffRequest } from "../types/group-debt-action.types";
import { resolveGroupDebtAction } from "../utils/group-debt-actions";
import {
  getGroupMemberIds,
  getGroupMemberName,
} from "../utils/group-expense-members";

export interface GroupDebtRowProps {
  debt: GroupDebt;
  members: readonly GroupMember[];
  /** TICKET-092: retained names for former and deleted members. */
  preservedNames?: Readonly<Record<string, string>>;
  viewerUid: string;
  /** True while another orphan debt of the list is being closed. */
  writeOffBusy: boolean;
  onSettle: (debt: GroupDebt) => void;
  /** Closes the orphan debt of a pair whose counterparty was deleted. */
  onWriteOff: (request: GroupDebtWriteOffRequest) => void;
}

/**
 * One "who owes whom" row. A live pair keeps the normal settle action; when the
 * counterparty is no longer a member (deleted account) the viewer can only close
 * the orphan balance with a write-off. Every other member reads it.
 */
export function GroupDebtRow({
  debt,
  members,
  preservedNames,
  viewerUid,
  writeOffBusy,
  onSettle,
  onWriteOff,
}: GroupDebtRowProps) {
  const theme = useFormTheme();
  const locale = useAppLocale();
  const { t } = useScopedTranslation(["groups", "groupExpenses"]);
  const nameOptions = {
    viewerUid,
    viewerLabel: t("groupExpenses:viewerName"),
    fallback: t("groupExpenses:deletedMember"),
    deletedMember: t("groupExpenses:deletedMember"),
    preservedNames,
  };
  const from = getGroupMemberName(members, debt.fromUserId, nameOptions);
  const to = getGroupMemberName(members, debt.toUserId, nameOptions);
  const amount = locale.formatCurrency(
    centsToAmount(debt.amountCents),
    debt.currency,
  );
  const action = resolveGroupDebtAction(
    debt,
    viewerUid,
    getGroupMemberIds(members),
  );
  const counterpartyName = viewerUid === debt.fromUserId ? to : from;

  return (
    <View style={styles.debtRowContainer}>
      <ThemedText style={[styles.debtRow, { color: theme.text }]}>
        {t("debtRow", { from, to, amount })}
      </ThemedText>

      {action === "settle" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("debtSettleAccessibility", { from, to, amount })}
          accessibilityHint={t("debtSettleHint")}
          onPress={() => onSettle(debt)}
          style={({ pressed }) => [
            styles.debtAction,
            { borderColor: theme.primary },
            pressed && groupExpensesStyles.pressed,
          ]}
        >
          <ThemedText style={[styles.debtActionText, { color: theme.primary }]}>
            {t("debtSettle")}
          </ThemedText>
        </Pressable>
      ) : null}

      {action === "write-off" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("debtWriteOffAccessibility", {
            from,
            to,
            amount,
          })}
          accessibilityHint={t("debtWriteOffHint")}
          accessibilityState={{ busy: writeOffBusy, disabled: writeOffBusy }}
          disabled={writeOffBusy}
          onPress={() =>
            onWriteOff({ debt, counterpartyName, amountLabel: amount })
          }
          style={({ pressed }) => [
            styles.debtAction,
            { borderColor: theme.primary },
            writeOffBusy && styles.debtActionDisabled,
            pressed && groupExpensesStyles.pressed,
          ]}
        >
          {writeOffBusy ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <ThemedText
              style={[styles.debtActionText, { color: theme.primary }]}
            >
              {t("debtWriteOff")}
            </ThemedText>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
