import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import {
  importPalette,
  importStyles as styles,
} from "../styles/import.styles";

export interface ImportHeaderProps {
  onBack: () => void;
}

/** Back action and title of the import screen. */
export function ImportHeader({ onBack }: ImportHeaderProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["import", "common"]);

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common:accessibility.back")}
        accessibilityHint={t("header.backHint")}
        onPress={onBack}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Ionicons
          name="chevron-back"
          size={importPalette.iconSize}
          color={theme.text}
          accessible={false}
        />
      </Pressable>

      <View style={styles.headerText}>
        <ThemedText type="title" accessibilityRole="header">
          {t("header.title")}
        </ThemedText>
        <ThemedText style={[styles.headerDescription, { color: theme.muted }]}>
          {t("header.description")}
        </ThemedText>
      </View>
    </View>
  );
}
