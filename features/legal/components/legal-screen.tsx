import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { legalStyles as styles } from "../styles/legal.styles";
import { LegalLinkRow } from "./legal-link-row";
import { LegalPolicyNotes } from "./legal-policy-notes";
import { LegalRouteHeader } from "./legal-route-header";

/**
 * In-app legal hub. It needs no session, so the login and verification screens
 * can rely on the same public documents it links.
 */
export function LegalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useScopedTranslation("legal");

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <LegalRouteHeader onBack={() => router.back()} />

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {t("documentsTitle")}
          </ThemedText>
          <LegalLinkRow documentId="privacy" />
          <LegalLinkRow documentId="terms" />
          <LegalLinkRow documentId="legal-notice" />
        </View>

        <LegalPolicyNotes />

        <View style={styles.section}>
          <LegalLinkRow documentId="account-deletion" />
        </View>
      </ScrollView>
    </ThemedView>
  );
}
