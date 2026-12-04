import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ErrorBanner } from "@/shared/components/molecules/error-banner";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ImportScreenStatus } from "../hooks/use-import-screen";
import {
  importPalette,
  importStyles as styles,
} from "../styles/import.styles";

export interface ImportActionsProps {
  status: ImportScreenStatus;
  errorKey: string | null;
  canImport: boolean;
  onImport: () => void;
  onCancel: () => void;
}

/**
 * Confirmation row. Writing keeps both buttons disabled and shows the busy
 * label; cancel discards the preflight without writing anything.
 */
export function ImportActions({
  status,
  errorKey,
  canImport,
  onImport,
  onCancel,
}: ImportActionsProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("import");
  const writing = status === "writing";
  const disabled = writing || !canImport;
  const errorMessage = errorKey ? tr(errorKey) : null;

  return (
    <View style={styles.section}>
      <ErrorBanner message={errorMessage} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("actions.import")}
        accessibilityHint={t("actions.importHint")}
        accessibilityState={{ disabled, busy: writing }}
        disabled={disabled}
        onPress={onImport}
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: theme.primary },
          pressed && styles.buttonPressed,
          disabled && styles.disabled,
        ]}
      >
        {writing ? (
          <ActivityIndicator size="small" color={theme.onPrimary} />
        ) : (
          <Ionicons
            name="cloud-upload-outline"
            size={importPalette.iconSize}
            color={theme.onPrimary}
            accessible={false}
          />
        )}
        <ThemedText
          style={[styles.primaryButtonText, { color: theme.onPrimary }]}
        >
          {writing ? t("actions.importing") : t("actions.import")}
        </ThemedText>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("actions.cancel")}
        accessibilityHint={t("actions.cancelHint")}
        accessibilityState={{ disabled: writing }}
        disabled={writing}
        onPress={onCancel}
        style={({ pressed }) => [
          styles.secondaryButton,
          { borderColor: theme.border, backgroundColor: theme.surface },
          pressed && styles.buttonPressed,
          writing && styles.disabled,
        ]}
      >
        <ThemedText style={[styles.secondaryButtonText, { color: theme.text }]}>
          {t("actions.cancel")}
        </ThemedText>
      </Pressable>
    </View>
  );
}
