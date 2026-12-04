import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { importStyles as styles } from "../styles/import.styles";

export interface ImportInfoRowProps {
  label: string;
  value: string;
}

/** Small label/value row used by the summary and settings sections. */
export function ImportInfoRow({ label, value }: ImportInfoRowProps) {
  const theme = useFormTheme();

  return (
    <View style={styles.infoRow}>
      <ThemedText style={[styles.infoLabel, { color: theme.muted }]}>
        {label}
      </ThemedText>
      <ThemedText style={[styles.infoValue, { color: theme.text }]}>
        {value}
      </ThemedText>
    </View>
  );
}
