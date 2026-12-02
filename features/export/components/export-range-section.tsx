import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ExportRange } from "../types/export.types";
import { exportStyles as styles } from "../styles/export.styles";
import { ExportDateBoundField } from "./export-date-bound-field";

export interface ExportRangeSectionProps {
  range: ExportRange;
  disabled: boolean;
  onChangeFrom: (isoDate: string) => void;
  onChangeTo: (isoDate: string) => void;
  onClearFrom: () => void;
  onClearTo: () => void;
}

/**
 * Free `desde`/`hasta` bounds. Both are optional and independently clearable;
 * an empty range means the full history.
 */
export function ExportRangeSection({
  range,
  disabled,
  onChangeFrom,
  onChangeTo,
  onClearFrom,
  onClearTo,
}: ExportRangeSectionProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("export");

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("range.title")}
      </ThemedText>
      <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
        {t("range.description")}
      </ThemedText>

      <ExportDateBoundField
        label={t("range.from")}
        valueIso={range.from}
        emptyLabel={t("range.noBound")}
        accessibilityLabel={t("range.fromAccessibility")}
        clearAccessibilityLabel={t("range.clearAccessibility", {
          label: t("range.from"),
        })}
        clearHint={t("range.clearHint")}
        disabled={disabled}
        onChangeDate={onChangeFrom}
        onClear={onClearFrom}
      />

      <ExportDateBoundField
        label={t("range.to")}
        valueIso={range.to}
        emptyLabel={t("range.noBound")}
        accessibilityLabel={t("range.toAccessibility")}
        clearAccessibilityLabel={t("range.clearAccessibility", {
          label: t("range.to"),
        })}
        clearHint={t("range.clearHint")}
        disabled={disabled}
        onChangeDate={onChangeTo}
        onClear={onClearTo}
      />
    </View>
  );
}
