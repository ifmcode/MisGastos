import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import {
  getFriendDisplayName,
  isMissingFriendProfile,
} from "@/features/friends/utils/friend-display";
import type { GroupMember } from "@/features/groups/types/group.types";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { accountDeletionSuccessorsStyles as styles } from "../styles/account-deletion-successors.styles";

export interface AccountDeletionSuccessorOptionProps {
  member: GroupMember;
  groupName: string;
  selected: boolean;
  onSelect: (uid: string) => void;
}

/** One radio option of the successor picker; the owner is never listed. */
export function AccountDeletionSuccessorOption({
  member,
  groupName,
  selected,
  onSelect,
}: AccountDeletionSuccessorOptionProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");
  const name = isMissingFriendProfile(member)
    ? t("successors.missingMember")
    : getFriendDisplayName(member);

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={t("successors.optionAccessibility", {
        name,
        group: groupName,
      })}
      accessibilityHint={t("successors.optionHint")}
      onPress={() => onSelect(member.uid)}
      style={({ pressed }) => [
        styles.option,
        {
          backgroundColor: selected ? theme.primarySoft : theme.surface,
          borderColor: selected ? theme.primary : theme.border,
        },
        pressed && styles.optionPressed,
      ]}
    >
      <View style={styles.optionText}>
        <ThemedText
          type="defaultSemiBold"
          numberOfLines={1}
          style={[
            styles.optionName,
            { color: selected ? theme.primary : theme.text },
          ]}
        >
          {name}
        </ThemedText>
        {member.email ? (
          <ThemedText
            style={[styles.optionMeta, { color: theme.muted }]}
            numberOfLines={1}
          >
            {member.email}
          </ThemedText>
        ) : null}
      </View>

      {selected ? (
        <Ionicons
          name="checkmark"
          size={18}
          color={theme.primary}
          accessible={false}
        />
      ) : null}
    </Pressable>
  );
}
