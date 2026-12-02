import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";

export interface AccountDeletionWarningBannerProps {
  /** Already translated notice; the component never owns copy. */
  message: string;
}

/** One offline, pending-sync or conflict notice of the deletion screen. */
export function AccountDeletionWarningBanner({
  message,
}: AccountDeletionWarningBannerProps) {
  const theme = useFormTheme();

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.warning, { backgroundColor: theme.warningSurface }]}
    >
      <Ionicons
        name="warning-outline"
        size={18}
        color={theme.warning}
        accessible={false}
      />
      <ThemedText style={[styles.warningText, { color: theme.warningText }]}>
        {message}
      </ThemedText>
    </View>
  );
}
