import { useRouter, type Href } from "expo-router";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { legalStyles as styles } from "../styles/legal.styles";

/**
 * `footer` is the compact inline pair used by the login and verification
 * screens; `plain` reuses the same links inside a section without the centred
 * footer spacing.
 */
export type LegalLinksVariant = "footer" | "plain";

export interface LegalLinksProps {
  variant?: LegalLinksVariant;
}

/** Privacy and terms links that work without a signed-in session. */
export function LegalLinks({ variant = "footer" }: LegalLinksProps) {
  const theme = useFormTheme();
  const router = useRouter();
  const { t } = useScopedTranslation("legal");
  const isFooter = variant === "footer";

  return (
    <View style={isFooter ? styles.footer : styles.footerPlain}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t("footer.privacyAccessibility")}
        accessibilityHint={t("footer.hint")}
        onPress={() => router.push("/legal/privacy" as Href)}
        style={({ pressed }) => [styles.footerLink, pressed && styles.pressed]}
      >
        <ThemedText style={[styles.footerText, { color: theme.primary }]}>
          {t("footer.privacy")}
        </ThemedText>
      </Pressable>

      <View style={[styles.footerDivider, { backgroundColor: theme.border }]} />

      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t("footer.termsAccessibility")}
        accessibilityHint={t("footer.hint")}
        onPress={() => router.push("/legal/terms" as Href)}
        style={({ pressed }) => [styles.footerLink, pressed && styles.pressed]}
      >
        <ThemedText style={[styles.footerText, { color: theme.primary }]}>
          {t("footer.terms")}
        </ThemedText>
      </Pressable>
    </View>
  );
}
