import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { deletedAccountTagStyles as styles } from "./deleted-account-tag.styles";

export interface DeletedAccountTagProps {
  /** Already translated "deleted account" copy; this component owns no text. */
  label: string;
}

/**
 * Red pill that marks a deleted account next to its retained display name. Copy
 * arrives translated, so the shared component imports no feature namespace.
 */
export function DeletedAccountTag({ label }: DeletedAccountTagProps) {
  const theme = useFormTheme();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[styles.tag, { backgroundColor: theme.dangerSurface }]}
    >
      <ThemedText
        accessible={false}
        style={[styles.label, { color: theme.danger }]}
      >
        {label}
      </ThemedText>
    </View>
  );
}
