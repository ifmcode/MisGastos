import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { legalStyles as styles } from "../styles/legal.styles";

/** Binding-language, shared-data and deletion summary of the legal hub. */
export function LegalPolicyNotes() {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("legal");
  const cardStyle = [
    styles.card,
    { borderColor: theme.border, backgroundColor: theme.surface },
  ];
  const bodyStyle = [styles.cardBody, { color: theme.muted }];

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        {t("notesTitle")}
      </ThemedText>

      <View style={cardStyle}>
        <ThemedText type="defaultSemiBold">{t("binding.title")}</ThemedText>
        <ThemedText style={bodyStyle}>{t("binding.body")}</ThemedText>
      </View>

      <View style={cardStyle}>
        <ThemedText type="defaultSemiBold">{t("sharedData.title")}</ThemedText>
        <ThemedText style={bodyStyle}>{t("sharedData.body")}</ThemedText>
      </View>

      <View style={cardStyle}>
        <ThemedText type="defaultSemiBold">{t("deletion.title")}</ThemedText>
        <ThemedText style={bodyStyle}>{t("deletion.body")}</ThemedText>
      </View>
    </View>
  );
}
