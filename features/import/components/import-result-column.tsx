import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { importStyles as styles } from "../styles/import.styles";

export interface ImportResultCountRow {
  key: string;
  value: number;
}

export interface ImportResultColumnProps {
  title: string;
  rows: readonly ImportResultCountRow[];
  highlightFailures?: boolean;
}

/** One written/failed column of the final report. */
export function ImportResultColumn({
  title,
  rows,
  highlightFailures = false,
}: ImportResultColumnProps) {
  const theme = useFormTheme();
  const { tr } = useScopedTranslation("import");

  return (
    <View style={styles.resultColumn}>
      <ThemedText style={styles.resultColumnTitle}>{title}</ThemedText>
      {rows.map((row) => (
        <View key={row.key} style={styles.resultRow}>
          <ThemedText style={[styles.resultLabel, { color: theme.muted }]}>
            {tr(`result.${row.key}`)}
          </ThemedText>
          <ThemedText
            style={[
              styles.resultValue,
              {
                color:
                  highlightFailures && row.value > 0
                    ? theme.danger
                    : theme.text,
              },
            ]}
          >
            {String(row.value)}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}
