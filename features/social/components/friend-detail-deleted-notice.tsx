import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { friendDetailStyles as styles } from "../styles/friend-detail.styles";

/**
 * TICKET-091: explains why a deleted friend keeps no create action. Reading the
 * history is allowed, and the payment and the write-off stay available; no new
 * shared record can be created with the retained friendship.
 */
export function FriendDetailDeletedNotice() {
  const theme = useFormTheme();
  const { t } = useTranslation("friends");

  return (
    <View
      style={[
        styles.deletedNotice,
        {
          borderColor: theme.warning,
          backgroundColor: theme.warningSurface,
        },
      ]}
    >
      <ThemedText style={[styles.meta, { color: theme.warningText }]}>
        {t("detail.deletedNotice")}
      </ThemedText>
    </View>
  );
}
