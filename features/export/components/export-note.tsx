import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { exportPalette, exportStyles as styles } from "../styles/export.styles";

/** Explicit exclusions so the file is never mistaken for a full backup. */
export function ExportNote() {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("export");

  return (
    <View
      style={[
        styles.note,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.noteHeader}>
        <Ionicons
          name="information-circle-outline"
          size={exportPalette.iconSize}
          color={theme.warning}
          accessible={false}
        />
        <ThemedText style={styles.noteTitle} accessibilityRole="header">
          {t("note.title")}
        </ThemedText>
      </View>
      <ThemedText style={[styles.noteText, { color: theme.muted }]}>
        {t("note.message")}
      </ThemedText>
    </View>
  );
}
