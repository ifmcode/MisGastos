import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { LegalLinks } from "@/features/legal/components/legal-links";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";

/** Permanent deletion, settled rule, online-only rule and shared-data policy. */
export function AccountDeletionExplanation() {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");

  return (
    <View
      style={[
        styles.card,
        { borderColor: theme.border, backgroundColor: theme.surface },
      ]}
    >
      <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
        {t("explanation.title")}
      </ThemedText>

      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.permanent")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.settled")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.groupSettled")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.online")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.sharedData")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("explanation.legal")}
      </ThemedText>

      <LegalLinks variant="plain" />
    </View>
  );
}
