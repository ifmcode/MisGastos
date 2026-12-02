import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { settingsStyles as styles } from "../styles/settings.styles";

/** Permanent-deletion entry, kept apart from the sign-out action. */
export function SettingsDangerZone() {
  const theme = useFormTheme();
  const router = useRouter();
  const { t } = useScopedTranslation("settings");

  return (
    <View style={styles.dangerZone}>
      <ThemedText style={[styles.dangerTitle, { color: theme.muted }]}>
        {t("dangerZone.title")}
      </ThemedText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("dangerZone.delete")}
        accessibilityHint={t("dangerZone.hint")}
        onPress={() => router.push("/account-deletion" as Href)}
        style={({ pressed }) => [
          styles.dangerButton,
          { borderColor: theme.danger },
          pressed && styles.logoutButtonPressed,
        ]}
      >
        <Ionicons name="trash-outline" size={18} color={theme.danger} />
        <ThemedText style={[styles.dangerButtonText, { color: theme.danger }]}>
          {t("dangerZone.delete")}
        </ThemedText>
      </Pressable>
    </View>
  );
}
