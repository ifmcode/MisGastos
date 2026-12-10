import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import type { FriendDetailBalanceLine } from "@/features/friends/utils/friend-detail";
import type { CurrencyCode } from "@/shared/constants/currencies";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import type { FriendWriteOffRequest } from "../hooks/use-friend-write-off";
import { friendDetailStyles as styles } from "../styles/friend-detail.styles";

export interface FriendOrphanDebtSectionProps {
  /** One line per pending currency of a deleted counterparty. */
  lines: readonly FriendDetailBalanceLine[];
  /** Currency with a write-off in flight, or null. */
  busyCurrency: CurrencyCode | null;
  onWriteOff: (request: FriendWriteOffRequest) => void;
  /** Opens the settlement form for this currency, in both directions. */
  onRegisterPayment: (line: FriendDetailBalanceLine) => void;
}

/**
 * TICKET-087/091: orphan debt of a pair whose profile was deleted. Each currency
 * keeps its own line, its own **record payment** navigation and its own **close
 * balance** action; nothing is summed. The payment opens the normal settlement
 * form (the service no longer notifies the deleted account) and is never blocked
 * by a write-off in flight.
 */
export function FriendOrphanDebtSection({
  lines,
  busyCurrency,
  onWriteOff,
  onRegisterPayment,
}: FriendOrphanDebtSectionProps) {
  const theme = useFormTheme();
  const locale = useAppLocale();
  const { t } = useTranslation(["friends", "settlements"]);

  if (lines.length === 0) return null;

  const name = t("friends:friends.deletedUser");
  const busy = busyCurrency !== null;

  return (
    <View
      style={[
        styles.orphanCard,
        { borderColor: theme.border, backgroundColor: theme.surface },
      ]}
    >
      <ThemedText type="defaultSemiBold" accessibilityRole="header">
        {t("friends:orphanDebt.title")}
      </ThemedText>
      <ThemedText style={[styles.meta, { color: theme.muted }]}>
        {t("friends:orphanDebt.message")}
      </ThemedText>

      {lines.map((line) => {
        const owesViewer = line.direction === "friend-owes-viewer";
        const amount = locale.formatCurrency(line.amount, line.currency);
        const pending = busyCurrency === line.currency;
        const label = owesViewer
          ? t("friends:balance.owesYou", { amount })
          : t("friends:balance.youOwe", { amount });

        return (
          <View key={line.currency} style={styles.orphanRow}>
            <ThemedText
              style={[
                styles.balanceLine,
                { color: owesViewer ? theme.success : theme.danger },
              ]}
            >
              {label}
            </ThemedText>

            <View style={styles.orphanActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(
                  "settlements:orphanPayment.actionAccessibility",
                  { amount, name },
                )}
                accessibilityHint={t("settlements:orphanPayment.actionHint")}
                accessibilityState={{ disabled: false }}
                onPress={() => onRegisterPayment(line)}
                style={({ pressed }) => [
                  styles.orphanAction,
                  { borderColor: theme.border },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText style={[styles.orphanActionText, { color: theme.text }]}>
                  {t("settlements:orphanPayment.action")}
                </ThemedText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("settlements:writeOff.actionAccessibility", {
                  amount,
                  name,
                })}
                accessibilityHint={t("settlements:writeOff.actionHint")}
                accessibilityState={{ busy: pending, disabled: busy }}
                disabled={busy}
                onPress={() =>
                  onWriteOff({ currency: line.currency, amountLabel: amount })
                }
                style={({ pressed }) => [
                  styles.orphanAction,
                  { borderColor: theme.primary },
                  busy && !pending && styles.actionDisabled,
                  pressed && styles.pressed,
                ]}
              >
                {pending ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <ThemedText
                    style={[styles.orphanActionText, { color: theme.primary }]}
                  >
                    {t("settlements:writeOff.action")}
                  </ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}
