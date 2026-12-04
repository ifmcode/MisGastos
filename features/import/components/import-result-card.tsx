import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type {
  ImportedSettings,
  ImportWriteResult,
} from "../types/import.types";
import {
  importPalette,
  importStyles as styles,
} from "../styles/import.styles";
import { ImportResultColumn } from "./import-result-column";

export interface ImportResultCardProps {
  result: ImportWriteResult;
  settings: ImportedSettings | null;
  applySettings: boolean;
  onReset: () => void;
}

/**
 * Final report. A partial failure keeps showing the written counts instead of
 * hiding them behind the error, and always offers a fresh import.
 */
export function ImportResultCard({
  result,
  settings,
  applySettings,
  onReset,
}: ImportResultCardProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("import");
  const failedTotal =
    result.failed.wallets +
    result.failed.categories +
    result.failed.movements +
    result.failed.transfers;
  const partial = failedTotal > 0 || result.errors.length > 0;
  const writtenRows = [
    { key: "wallets", value: result.written.wallets },
    { key: "categories", value: result.written.categories },
    { key: "movements", value: result.written.movements },
    { key: "transfers", value: result.written.transfers },
  ];
  const failedRows = [
    { key: "wallets", value: result.failed.wallets },
    { key: "categories", value: result.failed.categories },
    { key: "movements", value: result.failed.movements },
    { key: "transfers", value: result.failed.transfers },
  ];
  const settingsApplicable =
    settings !== null &&
    (settings.preferredCurrency !== undefined ||
      settings.language !== undefined ||
      settings.theme !== undefined);
  const settingsCopy = !settings
    ? null
    : !applySettings
      ? t("result.settingsSkipped")
      : !settingsApplicable
        ? t("result.settingsInformational")
        : result.written.settingsApplied
          ? t("result.settingsApplied")
          : t("result.settingsSkipped");

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.resultHeader}>
        <Ionicons
          name={partial ? "warning-outline" : "checkmark-circle"}
          size={importPalette.iconSize}
          color={partial ? theme.warning : theme.success}
          accessible={false}
        />
        <ThemedText
          type="defaultSemiBold"
          accessibilityRole="header"
          style={styles.resultTitle}
        >
          {partial ? t("result.partialTitle") : t("result.successTitle")}
        </ThemedText>
      </View>

      <ThemedText style={[styles.resultText, { color: theme.muted }]}>
        {partial ? t("result.partialMessage") : t("result.successMessage")}
      </ThemedText>

      <View style={styles.resultGrid}>
        <ImportResultColumn
          title={t("result.writtenTitle")}
          rows={writtenRows}
        />
        <ImportResultColumn
          title={t("result.failedTitle")}
          rows={failedRows}
          highlightFailures
        />
      </View>

      {settingsCopy ? (
        <ThemedText style={[styles.resultText, { color: theme.muted }]}>
          {settingsCopy}
        </ThemedText>
      ) : null}

      {result.errors.length > 0 ? (
        <ThemedText style={[styles.resultText, { color: theme.danger }]}>
          {t("result.errorsCount", { count: result.errors.length })}
        </ThemedText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("actions.reset")}
        accessibilityHint={t("actions.resetHint")}
        onPress={onReset}
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: theme.primary },
          pressed && styles.buttonPressed,
        ]}
      >
        <Ionicons
          name="refresh-outline"
          size={importPalette.iconSize}
          color={theme.onPrimary}
          accessible={false}
        />
        <ThemedText
          style={[styles.primaryButtonText, { color: theme.onPrimary }]}
        >
          {t("actions.reset")}
        </ThemedText>
      </Pressable>
    </View>
  );
}
