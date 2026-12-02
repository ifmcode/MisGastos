import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { loginStyles as styles } from "../styles/login.styles";
import { AuthFeedback } from "./auth-feedback";

export interface LoginTermsConsentProps {
  accepted: boolean;
  disabled: boolean;
  /** Already translated validation feedback. */
  errorMessage?: string | null;
  onToggle: () => void;
  onOpenLegal: () => void;
}

/**
 * Registration-only consent. The checkbox is the control; the "terms and
 * conditions" fragment is a separate link to the in-app legal hub.
 */
export function LoginTermsConsent({
  accepted,
  disabled,
  errorMessage,
  onToggle,
  onOpenLegal,
}: LoginTermsConsentProps) {
  const theme = useFormTheme();
  const { t } = useTranslation("auth");

  return (
    <View style={styles.consentSection}>
      <View style={styles.consentRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={t("login.termsAccessibility")}
          accessibilityHint={t("login.termsHint")}
          accessibilityState={{ checked: accepted, disabled }}
          disabled={disabled}
          hitSlop={10}
          onPress={onToggle}
          style={({ pressed }) => [
            styles.checkbox,
            {
              borderColor: accepted ? theme.primary : theme.border,
              backgroundColor: accepted ? theme.primary : theme.surface,
            },
            pressed && styles.checkboxPressed,
          ]}
        >
          {accepted ? (
            <Ionicons
              name="checkmark"
              size={16}
              color={theme.onPrimary}
              accessible={false}
            />
          ) : null}
        </Pressable>

        <ThemedText style={[styles.consentText, { color: theme.text }]}>
          {t("login.termsPrefix")}{" "}
          <ThemedText
            accessibilityRole="link"
            accessibilityLabel={t("login.termsLinkAccessibility")}
            onPress={onOpenLegal}
            style={[styles.consentLink, { color: theme.primary }]}
          >
            {t("login.termsLink")}
          </ThemedText>
        </ThemedText>
      </View>

      <AuthFeedback message={errorMessage} />
    </View>
  );
}
