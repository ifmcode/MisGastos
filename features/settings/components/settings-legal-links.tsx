import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { settingsStyles as styles } from "../styles/settings.styles";

/** Settings entry point of the legal hub; it needs no session. */
export function SettingsLegalLinks() {
  const theme = useFormTheme();
  const router = useRouter();
  const { t } = useScopedTranslation("settings");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("legalLinks.label")}
      accessibilityHint={t("legalLinks.hint")}
      onPress={() => router.push("/legal" as Href)}
      style={({ pressed }) => [
        styles.menuItem,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.menuItemPressed,
      ]}
    >
      <Ionicons name="document-text-outline" size={20} color={theme.primary} />
      <View style={styles.menuLabel}>
        <ThemedText type="defaultSemiBold">{t("legalLinks.label")}</ThemedText>
        <ThemedText style={[styles.helper, { color: theme.muted }]}>
          {t("legalLinks.description")}
        </ThemedText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.muted} />
    </Pressable>
  );
}
