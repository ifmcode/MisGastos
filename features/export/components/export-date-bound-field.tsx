import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { DatePickerModal } from "@/shared/components/molecules/date-picker-modal";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { exportPalette, exportStyles as styles } from "../styles/export.styles";

export interface ExportDateBoundFieldProps {
  /** Already translated, e.g. "Desde". */
  label: string;
  /** `YYYY-MM-DD`, or `null` while the bound stays open. */
  valueIso: string | null;
  /** Already translated, e.g. "Sin límite". */
  emptyLabel: string;
  /** Screen-reader context, e.g. "Fecha inicial de la exportación". */
  accessibilityLabel: string;
  clearAccessibilityLabel: string;
  clearHint: string;
  disabled: boolean;
  onChangeDate: (isoDate: string) => void;
  onClear: () => void;
}

/**
 * Optional date bound: the shared calendar picker plus a clear action. Both
 * bounds are independent, so the range is never forced to a calendar month.
 */
export function ExportDateBoundField({
  label,
  valueIso,
  emptyLabel,
  accessibilityLabel,
  clearAccessibilityLabel,
  clearHint,
  disabled,
  onChangeDate,
  onClear,
}: ExportDateBoundFieldProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("export");
  const { formatDate } = useAppLocale();
  const [pickerVisible, setPickerVisible] = useState(false);
  const displayValue = valueIso === null ? emptyLabel : formatDate(valueIso);

  return (
    <View style={styles.field}>
      <ThemedText style={[styles.fieldLabel, { color: theme.muted }]}>
        {label}
      </ThemedText>

      <View style={styles.fieldRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("range.valueAccessibility", {
            label: accessibilityLabel,
            value: displayValue,
          })}
          accessibilityHint={t("range.openHint")}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => setPickerVisible(true)}
          style={({ pressed }) => [
            styles.fieldTrigger,
            { backgroundColor: theme.surface, borderColor: theme.border },
            pressed && styles.fieldTriggerPressed,
          ]}
        >
          <Ionicons
            name="calendar-outline"
            size={exportPalette.iconSize}
            color={theme.muted}
            accessible={false}
          />
          <ThemedText
            numberOfLines={1}
            style={[
              styles.fieldValue,
              { color: valueIso === null ? theme.muted : theme.text },
            ]}
          >
            {displayValue}
          </ThemedText>
        </Pressable>

        {valueIso === null ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={clearAccessibilityLabel}
            accessibilityHint={clearHint}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onClear}
            hitSlop={8}
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
          >
            <Ionicons
              name="close-circle"
              size={exportPalette.iconSize}
              color={theme.muted}
              accessible={false}
            />
          </Pressable>
        )}
      </View>

      <DatePickerModal
        visible={pickerVisible}
        valueIso={valueIso ?? ""}
        onClose={() => setPickerVisible(false)}
        onSelect={(isoDate) => {
          setPickerVisible(false);
          onChangeDate(isoDate);
        }}
      />
    </View>
  );
}
