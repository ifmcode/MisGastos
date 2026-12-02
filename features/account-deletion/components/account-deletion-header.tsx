import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import {
  accountDeletionPalette,
  accountDeletionStyles as styles,
} from "../styles/account-deletion.styles";

export interface AccountDeletionHeaderProps {
  email: string | null;
  onBack: () => void;
}

/** Back action, title and the account email of the deletion screen. */
export function AccountDeletionHeader({
  email,
  onBack,
}: AccountDeletionHeaderProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["account", "common"]);

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common:accessibility.back")}
        accessibilityHint={t("backHint")}
        onPress={onBack}
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name="chevron-back"
          size={accountDeletionPalette.iconSize}
          color={theme.text}
          accessible={false}
        />
      </Pressable>

      <View style={styles.headerText}>
        <ThemedText type="title" accessibilityRole="header">
          {t("title")}
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.muted }]}>
          {email ?? t("subtitle")}
        </ThemedText>
      </View>
    </View>
  );
}
