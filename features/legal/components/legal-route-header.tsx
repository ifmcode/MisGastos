import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { legalPalette, legalStyles as styles } from "../styles/legal.styles";

export interface LegalRouteHeaderProps {
  onBack: () => void;
}

/** Back action and title of the in-app legal hub. */
export function LegalRouteHeader({ onBack }: LegalRouteHeaderProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["legal", "common"]);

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
          size={legalPalette.iconSize}
          color={theme.text}
          accessible={false}
        />
      </Pressable>

      <View style={styles.headerText}>
        <ThemedText type="title" accessibilityRole="header">
          {t("title")}
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.muted }]}>
          {t("subtitle")}
        </ThemedText>
      </View>
    </View>
  );
}
