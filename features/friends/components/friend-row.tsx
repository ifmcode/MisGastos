import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { DeletedAccountTag } from "@/shared/components/molecules/deleted-account-tag";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";
import { joinMetaParts } from "@/shared/utils/join-meta";

import { friendsStyles as styles } from "../styles/friends.styles";
import type { Friend } from "../types/friend.types";
import {
  centsToAmount,
  getFriendBalanceDirection,
} from "../utils/friend-balance";
import { getFriendDisplayLabel } from "../utils/friend-display";

export interface FriendRowProps {
  friend: Friend;
  /** Opens the friend detail; removal lives on that screen (TICKET-042). */
  onOpen: (friend: Friend) => void;
}

/**
 * Accepted friend row: identity, one derived balance line per currency and a
 * chevron that opens the detail. Currencies are never converted.
 */
export function FriendRow({ friend, onOpen }: FriendRowProps) {
  const theme = useFormTheme();
  const locale = useAppLocale();
  const { t } = useScopedTranslation("friends");
  const deletedLabel = t("friends.deletedUser");
  const name = getFriendDisplayLabel(
    friend,
    deletedLabel,
    friend.preservedName,
  );
  // The retained name decides the layout, never the resolved label: a retained
  // name equal to "Cuenta eliminada" still keeps its name plus the red tag.
  const hasRetainedName =
    friend.deleted && Boolean(friend.preservedName?.trim());
  const showName = !friend.deleted || hasRetainedName;
  // Without a retained name only the tag is rendered. The pressable label
  // replaces its children, so the tag is announced here.
  const spokenName = hasRetainedName
    ? joinMetaParts([name, deletedLabel], ", ")
    : name;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("friends.openAccessibility", { name: spokenName })}
      accessibilityHint={t("friends.openHint")}
      onPress={() => onOpen(friend)}
      style={({ pressed }) => [
        styles.friendCard,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.friendBody}>
        <View style={styles.friendNameRow}>
          {showName ? (
            <ThemedText
              type="defaultSemiBold"
              style={styles.friendName}
              numberOfLines={1}
            >
              {name}
            </ThemedText>
          ) : null}
          {friend.deleted ? (
            <DeletedAccountTag label={deletedLabel} />
          ) : null}
        </View>
        {!friend.deleted && friend.email ? (
          <ThemedText
            style={[styles.rowMeta, { color: theme.muted }]}
            numberOfLines={1}
          >
            {friend.email}
          </ThemedText>
        ) : null}

        {friend.balances.length === 0 ? (
          <ThemedText style={[styles.friendBalance, { color: theme.muted }]}>
            {t("balance.settled")}
          </ThemedText>
        ) : (
          friend.balances.map((balance) => {
            const direction = getFriendBalanceDirection(
              balance.netBalanceCents,
            );
            const owesViewer = direction === "friend-owes-viewer";
            const amount = locale.formatCurrency(
              Math.abs(centsToAmount(balance.netBalanceCents)),
              balance.currency,
            );
            const label = owesViewer
              ? t("balance.owesYou", { amount })
              : t("balance.youOwe", { amount });

            return (
              <ThemedText
                key={balance.currency}
                style={[
                  styles.friendBalance,
                  { color: owesViewer ? theme.success : theme.danger },
                ]}
              >
                {label}
              </ThemedText>
            );
          })
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.muted}
        accessible={false}
      />
    </Pressable>
  );
}
