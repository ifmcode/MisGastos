import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ErrorBanner } from "@/shared/components/molecules/error-banner";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ExportBusyState } from "../hooks/use-export-actions";
import { exportPalette, exportStyles as styles } from "../styles/export.styles";

export interface ExportActionsProps {
  busy: ExportBusyState;
  canExport: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  onExportXlsx: () => void;
  onExportPdf: () => void;
}

/**
 * Primary XLSX export plus the read-only PDF alternative. Both stay disabled
 * without a snapshot or a selected wallet, and show their busy label while the
 * synchronous serialization runs.
 */
export function ExportActions({
  busy,
  canExport,
  errorMessage,
  successMessage,
  onExportXlsx,
  onExportPdf,
}: ExportActionsProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("export");
  const disabled = !canExport || busy !== "idle";
  const xlsxBusy = busy === "xlsx";
  const pdfBusy = busy === "pdf";

  return (
    <View style={styles.actions}>
      <ErrorBanner message={errorMessage} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("actions.xlsx")}
        accessibilityHint={t("actions.xlsxHint")}
        accessibilityState={{ disabled, busy: xlsxBusy }}
        disabled={disabled}
        onPress={onExportXlsx}
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: theme.primary },
          pressed && styles.primaryPressed,
          disabled && styles.disabled,
        ]}
      >
        {xlsxBusy ? (
          <ActivityIndicator size="small" color={theme.onPrimary} />
        ) : (
          <Ionicons
            name="download-outline"
            size={exportPalette.iconSize}
            color={theme.onPrimary}
            accessible={false}
          />
        )}
        <ThemedText style={[styles.primaryText, { color: theme.onPrimary }]}>
          {xlsxBusy ? t("actions.busyXlsx") : t("actions.xlsx")}
        </ThemedText>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("actions.pdf")}
        accessibilityHint={t("actions.pdfHint")}
        accessibilityState={{ disabled, busy: pdfBusy }}
        disabled={disabled}
        onPress={onExportPdf}
        style={({ pressed }) => [
          styles.secondaryButton,
          { borderColor: theme.border, backgroundColor: theme.surface },
          pressed && styles.secondaryPressed,
          disabled && styles.disabled,
        ]}
      >
        {pdfBusy ? (
          <ActivityIndicator size="small" color={theme.primary} />
        ) : (
          <Ionicons
            name="document-text-outline"
            size={exportPalette.iconSize}
            color={theme.primary}
            accessible={false}
          />
        )}
        <ThemedText style={[styles.secondaryText, { color: theme.text }]}>
          {pdfBusy ? t("actions.busyPdf") : t("actions.pdf")}
        </ThemedText>
      </Pressable>

      {successMessage ? (
        <View style={styles.feedbackRow}>
          <Ionicons
            name="checkmark-circle"
            size={exportPalette.iconSize}
            color={theme.success}
            accessible={false}
          />
          <ThemedText
            accessibilityLiveRegion="polite"
            style={[styles.successHint, { color: theme.text }]}
          >
            {successMessage}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}
