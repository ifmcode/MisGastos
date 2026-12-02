import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { centsToAmount } from "@/features/friends/utils/friend-balance";
import type { AccountDeletionBlocker } from "@/features/account-deletion/types/account-deletion.types";
import { ThemedText } from "@/components/themed-text";
import { DEFAULT_CURRENCY } from "@/shared/constants/currencies";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  accountDeletionPalette,
  accountDeletionStyles as styles,
} from "../styles/account-deletion.styles";

export interface AccountDeletionBlockerRowProps {
  blocker: AccountDeletionBlocker;
  onSettle: (blocker: AccountDeletionBlocker) => void;
  onTransferOwnership: (blocker: AccountDeletionBlocker) => void;
}

type DirectionKey =
  | "friendOwesYou"
  | "youOweFriend"
  | "youAreOwed"
  | "youOwe";

const BLOCKER_ICONS = {
  friend: "person-outline",
  group: "people-outline",
  "owned-group": "key-outline",
} as const;

/**
 * Friend nets are positive when the friend owes the viewer; the viewer's group
 * net is positive when the group owes them, so the copy differs per kind.
 */
function resolveDirection(blocker: AccountDeletionBlocker): DirectionKey | null {
  if (blocker.netCents === null) return null;

  const isOwed = blocker.netCents > 0;
  if (blocker.kind === "friend") {
    return isOwed ? "friendOwesYou" : "youOweFriend";
  }
  return isOwed ? "youAreOwed" : "youOwe";
}

/** One outstanding balance with the action that unblocks the deletion. */
export function AccountDeletionBlockerRow({
  blocker,
  onSettle,
  onTransferOwnership,
}: AccountDeletionBlockerRowProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("account");
  const { formatCurrency } = useAppLocale();
  const direction = resolveDirection(blocker);
  const isOwnedGroup = blocker.kind === "owned-group";
  const amount = formatCurrency(
    Math.abs(centsToAmount(blocker.netCents ?? 0)),
    blocker.currency ?? DEFAULT_CURRENCY,
  );
  const message = direction
    ? tr(`blockers.${direction}`, { name: blocker.name, amount })
    : t("blockers.ownedGroupBody");

  const actionLabel = isOwnedGroup
    ? t("blockers.transfer")
    : t("blockers.settle");
  let accessibilityLabel = t("blockers.settleGroupAccessibility", {
    name: blocker.name,
  });
  if (blocker.kind === "friend") {
    accessibilityLabel = t("blockers.settleFriendAccessibility", {
      name: blocker.name,
    });
  }
  if (isOwnedGroup) {
    accessibilityLabel = t("blockers.transferAccessibility", {
      name: blocker.name,
    });
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={
        isOwnedGroup ? t("blockers.transferHint") : t("blockers.settleHint")
      }
      onPress={() =>
        isOwnedGroup ? onTransferOwnership(blocker) : onSettle(blocker)
      }
      style={({ pressed }) => [
        styles.card,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.blockerRow}>
        <View style={styles.blockerMain}>
          <Ionicons
            name={BLOCKER_ICONS[blocker.kind]}
            size={accountDeletionPalette.iconSize}
            color={theme.primary}
            accessible={false}
          />
          <View style={styles.blockerContent}>
            <ThemedText style={styles.blockerName} numberOfLines={2}>
              {blocker.name}
            </ThemedText>
            <ThemedText style={[styles.blockerMeta, { color: theme.muted }]}>
              {message}
            </ThemedText>
          </View>
        </View>

        <View style={styles.actionColumn}>
          <ThemedText style={[styles.actionText, { color: theme.primary }]}>
            {actionLabel}
          </ThemedText>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.muted}
            accessible={false}
          />
        </View>
      </View>
    </Pressable>
  );
}
