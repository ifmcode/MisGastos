import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ImportPlan } from "../types/import.types";
import { importStyles as styles } from "../styles/import.styles";

export interface ImportSummaryProps {
  plan: ImportPlan;
  fileName: string | null;
  reusedCount: number;
  skippedCount: number;
}

/**
 * Preflight summary: the counts the user compares against the file plus the
 * source and contract version.
 */
export function ImportSummary({
  plan,
  fileName,
  reusedCount,
  skippedCount,
}: ImportSummaryProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("import");
  const counts = plan.counts;
  const stats = [
    { key: "wallets", value: counts.walletsCreated },
    { key: "categories", value: counts.categoriesCreated },
    { key: "movements", value: counts.movementsCreated },
    { key: "transfers", value: counts.transfersCreated },
    { key: "reused", value: reusedCount },
    { key: "skipped", value: skippedCount },
  ] as const;

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("summary.title")}
      </ThemedText>

      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <View
            key={stat.key}
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ThemedText style={[styles.statValue, { color: theme.text }]}>
              {stat.value}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.muted }]}>
              {tr(`summary.${stat.key}`)}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.infoList}>
        {fileName ? (
          <View style={styles.infoRow}>
            <ThemedText style={[styles.infoLabel, { color: theme.muted }]}>
              {t("summary.fileLabel")}
            </ThemedText>
            <ThemedText style={[styles.infoValue, { color: theme.text }]}>
              {fileName}
            </ThemedText>
          </View>
        ) : null}
        <View style={styles.infoRow}>
          <ThemedText style={[styles.infoLabel, { color: theme.muted }]}>
            {t("source.label")}
          </ThemedText>
          <ThemedText style={[styles.infoValue, { color: theme.text }]}>
            {tr(`source.${plan.model.source}`)}
          </ThemedText>
        </View>
        <View style={styles.infoRow}>
          <ThemedText style={[styles.infoLabel, { color: theme.muted }]}>
            {t("summary.versionLabel")}
          </ThemedText>
          <ThemedText style={[styles.infoValue, { color: theme.text }]}>
            {String(plan.model.formatVersion)}
          </ThemedText>
        </View>
      </View>

      {plan.settings ? null : (
        <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
          {t("summary.settingsMissing")}
        </ThemedText>
      )}
    </View>
  );
}
