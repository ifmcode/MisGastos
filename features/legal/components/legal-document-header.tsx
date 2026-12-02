import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { legalPalette, legalStyles as styles } from "../styles/legal.styles";

export interface LegalDocumentHeaderProps {
  title: string;
  onBack: () => void;
}

/** Back action and title of one in-app legal document. */
export function LegalDocumentHeader({
  title,
  onBack,
}: LegalDocumentHeaderProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["legal", "common"]);

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common:accessibility.back")}
        accessibilityHint={t("legal:backHint")}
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
          {title}
        </ThemedText>
      </View>
    </View>
  );
}
