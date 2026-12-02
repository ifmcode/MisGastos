import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  accountDeletionPalette,
  accountDeletionStyles as styles,
} from "../styles/account-deletion.styles";

/** Confirmation shown right before the login redirect. */
export function AccountDeletionSuccess() {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.successCard,
        {
          borderColor: theme.success,
          backgroundColor: theme.successSurface,
        },
      ]}
    >
      <View style={styles.successHeader}>
        <Ionicons
          name="checkmark-circle"
          size={accountDeletionPalette.checkSize}
          color={theme.success}
          accessible={false}
        />
        <ThemedText style={styles.successTitle}>
          {t("success.title")}
        </ThemedText>
      </View>
      <ThemedText style={[styles.successBody, { color: theme.muted }]}>
        {t("success.body")}
      </ThemedText>
    </View>
  );
}
