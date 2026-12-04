import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ImportedSettings } from "../types/import.types";
import { importStyles as styles } from "../styles/import.styles";
import { ImportChoiceGroup } from "./import-choice-group";
import { ImportInfoRow } from "./import-info-row";

type SettingsChoice = "apply" | "skip";

export interface ImportSettingsSectionProps {
  settings: ImportedSettings;
  applySettings: boolean;
  disabled: boolean;
  onChangeApply: (apply: boolean) => void;
}

/**
 * `Ajustes` sheet values. They are skipped by default and never overwrite the
 * profile unless the user explicitly chooses to apply them.
 */
export function ImportSettingsSection({
  settings,
  applySettings,
  disabled,
  onChangeApply,
}: ImportSettingsSectionProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("import");
  const empty = t("settings.emptyValue");
  const selected: SettingsChoice = applySettings ? "apply" : "skip";
  const options = [
    { value: "apply" as const, label: t("settings.apply") },
    { value: "skip" as const, label: t("settings.skip") },
  ];
  const includeDefault =
    settings.includeInTotalDefault === undefined
      ? empty
      : t(settings.includeInTotalDefault ? "values.yes" : "values.no");

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("settings.title")}
      </ThemedText>
      <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
        {t("settings.description")}
      </ThemedText>

      <View style={styles.infoList}>
        <ImportInfoRow
          label={t("settings.preferredCurrency")}
          value={settings.preferredCurrency ?? empty}
        />
        <ImportInfoRow
          label={t("settings.language")}
          value={
            settings.language
              ? tr(`languages.${settings.language}`)
              : empty
          }
        />
        <ImportInfoRow
          label={t("settings.theme")}
          value={settings.theme ? tr(`themes.${settings.theme}`) : empty}
        />
        <ImportInfoRow
          label={t("settings.includeInTotalDefault")}
          value={includeDefault}
        />
      </View>

      <ImportChoiceGroup
        options={options}
        selected={selected}
        groupLabel={t("settings.groupAccessibility")}
        disabled={disabled}
        onChange={(value) => onChangeApply(value === "apply")}
      />

      <View style={styles.warningRow}>
        <Ionicons
          name="lock-closed-outline"
          size={16}
          color={theme.muted}
          accessible={false}
        />
        <ThemedText style={[styles.warningText, { color: theme.muted }]}>
          {t("settings.profileNote")}
        </ThemedText>
      </View>
    </View>
  );
}
