import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import type { GroupMember } from "@/features/groups/types/group.types";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  accountDeletionSuccessorsPalette,
  accountDeletionSuccessorsStyles as styles,
} from "../styles/account-deletion-successors.styles";
import { AccountDeletionSuccessorOption } from "./account-deletion-successor-option";

export interface AccountDeletionSuccessorPickerProps {
  visible: boolean;
  groupName: string;
  /** Active members other than the owner, already filtered by the caller. */
  members: readonly GroupMember[];
  selectedUid: string;
  onSelect: (uid: string) => void;
  onClose: () => void;
}

/** Modal list of members that can receive the ownership of one group. */
export function AccountDeletionSuccessorPicker({
  visible,
  groupName,
  members,
  selectedUid,
  onSelect,
  onClose,
}: AccountDeletionSuccessorPickerProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          onPress={onClose}
          style={styles.backdrop}
        />
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.header}>
            <ThemedText
              type="defaultSemiBold"
              accessibilityRole="header"
              style={styles.title}
            >
              {t("successors.pickerTitle", { group: groupName })}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("successors.pickerClose")}
              onPress={onClose}
              hitSlop={8}
              style={styles.closeButton}
            >
              <Ionicons
                name="close"
                size={accountDeletionSuccessorsPalette.iconSize}
                color={theme.muted}
                accessible={false}
              />
            </Pressable>
          </View>

          <ThemedText style={[styles.helper, { color: theme.muted }]}>
            {t("successors.pickerHint")}
          </ThemedText>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {members.map((member) => (
              <AccountDeletionSuccessorOption
                key={member.uid}
                member={member}
                groupName={groupName}
                selected={selectedUid === member.uid}
                onSelect={onSelect}
              />
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
