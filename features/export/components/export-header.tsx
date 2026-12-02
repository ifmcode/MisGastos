import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { exportPalette, exportStyles as styles } from "../styles/export.styles";

export interface ExportHeaderProps {
  onBack: () => void;
}

/** Back action, title and the scope of what the export contains. */
export function ExportHeader({ onBack }: ExportHeaderProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["export", "common"]);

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
          size={exportPalette.iconSize}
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
