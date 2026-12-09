import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import {
  getFriendDisplayName,
  isMissingFriendProfile,
} from "@/features/friends/utils/friend-display";
import type { AccountDeletionOwnedGroup } from "@/features/account-deletion/types/account-deletion.types";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";
import { joinMetaParts } from "@/shared/utils/join-meta";

import { accountDeletionStyles as baseStyles } from "../styles/account-deletion.styles";
import {
  accountDeletionSuccessorsPalette,
  accountDeletionSuccessorsStyles as styles,
} from "../styles/account-deletion-successors.styles";

export interface AccountDeletionSuccessorRowProps {
  entry: AccountDeletionOwnedGroup;
  successorUid: string | undefined;
  onPress: () => void;
}

/** One owned group with its current owner role and chosen successor. */
export function AccountDeletionSuccessorRow({
  entry,
  successorUid,
  onPress,
}: AccountDeletionSuccessorRowProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");
  const successor = entry.members.find((member) => member.uid === successorUid);
  const name = successor
    ? isMissingFriendProfile(successor)
      ? t("successors.missingMember")
      : getFriendDisplayName(successor)
    : null;
  const groupName = entry.group.name;
  const meta = joinMetaParts([
    t("successors.owner"),
    name ? null : t("successors.noSuccessor"),
  ]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: name !== null }}
      accessibilityLabel={
        name
          ? t("successors.rowSelectedAccessibility", {
              group: groupName,
              name,
            })
          : t("successors.rowAccessibility", { group: groupName })
      }
      accessibilityHint={
        name ? t("successors.rowSelectedHint") : t("successors.rowHint")
      }
      onPress={onPress}
      style={({ pressed }) => [
        baseStyles.card,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && baseStyles.pressed,
      ]}
    >
      <View style={styles.row}>
        <Ionicons
          name="people-outline"
          size={accountDeletionSuccessorsPalette.iconSize}
          color={theme.primary}
          accessible={false}
        />
        <View style={styles.rowMain}>
          <ThemedText numberOfLines={2} style={styles.rowName}>
            {groupName}
          </ThemedText>
          <ThemedText style={[styles.rowMeta, { color: theme.muted }]}>
            {meta}
          </ThemedText>
        </View>

        <View style={styles.rowAction}>
          <ThemedText
            numberOfLines={1}
            style={[
              styles.rowActionText,
              { color: name ? theme.text : theme.primary },
            ]}
          >
            {name ?? t("successors.choose")}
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
