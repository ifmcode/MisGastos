import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { importStyles as styles } from "../styles/import.styles";

export interface ImportChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface ImportChoiceGroupProps<T extends string> {
  options: readonly ImportChoiceOption<T>[];
  selected: T;
  groupLabel: string;
  disabled?: boolean;
  onChange: (value: T) => void;
}

/**
 * Small radio group used for the per-entity and per-file decisions. It keeps
 * the base button plus the selected variant instead of duplicating styles.
 */
export function ImportChoiceGroup<T extends string>({
  options,
  selected,
  groupLabel,
  disabled = false,
  onChange,
}: ImportChoiceGroupProps<T>) {
  const theme = useFormTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={groupLabel}
      style={styles.choiceGroup}
    >
      {options.map((option) => {
        const isSelected = option.value === selected;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected, disabled }}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.choiceButton,
              {
                borderColor: isSelected ? theme.primary : theme.border,
                backgroundColor: isSelected ? theme.primarySoft : theme.surface,
              },
              pressed && styles.buttonPressed,
              disabled && styles.disabled,
            ]}
          >
            <ThemedText
              style={[
                styles.choiceLabel,
                { color: isSelected ? theme.primary : theme.text },
              ]}
            >
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
