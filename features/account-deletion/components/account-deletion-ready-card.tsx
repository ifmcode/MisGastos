import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  accountDeletionPalette,
  accountDeletionStyles as styles,
} from "../styles/account-deletion.styles";

/** Success check shown once every friend and group balance is settled. */
export function AccountDeletionReadyCard() {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");

  return (
    <View
      style={[
        styles.readyCard,
        {
          borderColor: theme.success,
          backgroundColor: theme.successSurface,
        },
      ]}
    >
      <Ionicons
        name="checkmark-circle"
        size={accountDeletionPalette.checkSize}
        color={theme.success}
        accessible={false}
      />
      <View style={styles.readyContent}>
        <ThemedText style={styles.readyTitle}>
          {t("ready.title")}
        </ThemedText>
        <ThemedText style={[styles.readyBody, { color: theme.muted }]}>
          {t("ready.body")}
        </ThemedText>
      </View>
    </View>
  );
}
