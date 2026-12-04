import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type {
  ImportRecordDecision,
  ImportResolution,
} from "../types/import.types";
import { importStyles as styles } from "../styles/import.styles";
import { ImportChoiceGroup } from "./import-choice-group";

export interface ImportRecordConflictsProps {
  decisions: readonly ImportRecordDecision[];
  disabled: boolean;
  onResolutionChange: (key: string, resolution: ImportResolution) => void;
}

/**
 * Same-id movement/transfer collisions. Records have no editable name, so the
 * row offers exactly the resolutions the preflight allows.
 */
export function ImportRecordConflicts({
  decisions,
  disabled,
  onResolutionChange,
}: ImportRecordConflictsProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("import");

  if (decisions.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("recordConflicts.title")}
      </ThemedText>
      <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
        {t("recordConflicts.description")}
      </ThemedText>

      <View style={styles.entityList}>
        {decisions.map((decision) => {
          const kindLabel = t(
            decision.kind === "movement"
              ? "recordConflicts.movement"
              : "recordConflicts.transfer",
          );
          const options = decision.allowedResolutions.map((resolution) => ({
            value: resolution,
            label: tr(`resolution.${resolution}`),
          }));

          return (
            <View
              key={decision.key}
              style={[styles.entityRow, { borderColor: theme.border }]}
            >
              <View style={styles.entityHeader}>
                <ThemedText
                  type="defaultSemiBold"
                  style={styles.entityName}
                >
                  {t("recordConflicts.decision", {
                    kind: kindLabel,
                    label: decision.label,
                  })}
                </ThemedText>
                <ThemedText
                  style={[styles.entityMeta, { color: theme.muted }]}
                >
                  {tr(`status.${decision.status}`)}
                </ThemedText>
              </View>

              {decision.status === "blocked" ? (
                <ThemedText
                  style={[styles.entityHint, { color: theme.warningText }]}
                >
                  {t("recordConflicts.blocked")}
                </ThemedText>
              ) : null}

              <ImportChoiceGroup
                options={options}
                selected={decision.resolution}
                groupLabel={t("recordConflicts.groupAccessibility", {
                  label: decision.label,
                })}
                disabled={disabled}
                onChange={(resolution) =>
                  onResolutionChange(decision.key, resolution)
                }
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
