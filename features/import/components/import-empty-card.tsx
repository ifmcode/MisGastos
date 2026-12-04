import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  importPalette,
  importStyles as styles,
} from "../styles/import.styles";

export interface ImportEmptyCardProps {
  disabled?: boolean;
  onPick: () => void;
}

/**
 * Empty state with the accepted sources, the explicit no-JSON note and the
 * action that opens the platform file picker.
 */
export function ImportEmptyCard({
  disabled = false,
  onPick,
}: ImportEmptyCardProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("import");
  const sources = [t("idle.sourceMisgastos"), t("idle.sourceMyFinance")];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Ionicons
          name="cloud-upload-outline"
          size={importPalette.iconSize}
          color={theme.primary}
          accessible={false}
        />
        <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
          {t("idle.title")}
        </ThemedText>
      </View>

      <ThemedText style={[styles.cardText, { color: theme.muted }]}>
        {t("idle.description")}
      </ThemedText>

      <ThemedText style={[styles.fieldLabel, { color: theme.muted }]}>
        {t("idle.sourcesTitle")}
      </ThemedText>

      <View style={styles.sourceList}>
        {sources.map((source) => (
          <View key={source} style={styles.sourceRow}>
            <Ionicons
              name="document-text-outline"
              size={16}
              color={theme.muted}
              accessible={false}
            />
            <ThemedText style={[styles.sourceText, { color: theme.text }]}>
              {source}
            </ThemedText>
          </View>
        ))}
      </View>

      <View
        style={[styles.note, { borderColor: theme.border }]}
        accessibilityRole="summary"
      >
        <ThemedText style={[styles.noteText, { color: theme.warningText }]}>
          {t("idle.noJson")}
        </ThemedText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("idle.pickAccessibility")}
        accessibilityHint={t("idle.pickHint")}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPick}
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: theme.primary },
          pressed && styles.buttonPressed,
          disabled && styles.disabled,
        ]}
      >
        <Ionicons
          name="folder-open-outline"
          size={importPalette.iconSize}
          color={theme.onPrimary}
          accessible={false}
        />
        <ThemedText
          style={[styles.primaryButtonText, { color: theme.onPrimary }]}
        >
          {t("idle.pick")}
        </ThemedText>
      </Pressable>
    </View>
  );
}
