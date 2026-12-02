import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { Pressable } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { legalPalette, legalStyles as styles } from "../styles/legal.styles";

/** Single link to the in-app legal hub; used by the login screen. */
export function LegalHubLink() {
  const theme = useFormTheme();
  const router = useRouter();
  const { t } = useScopedTranslation("legal");

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t("hubLinkAccessibility")}
      accessibilityHint={t("hubLinkHint")}
      onPress={() => router.push("/legal" as Href)}
      style={({ pressed }) => [styles.hubLink, pressed && styles.pressed]}
    >
      <Ionicons
        name="shield-checkmark-outline"
        size={legalPalette.iconSize}
        color={theme.primary}
        accessible={false}
      />
      <ThemedText style={[styles.hubLinkText, { color: theme.primary }]}>
        {t("hubLink")}
      </ThemedText>
    </Pressable>
  );
}
