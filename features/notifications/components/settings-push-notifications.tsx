import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { settingsStyles } from "@/features/settings/styles/settings.styles";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { usePushPermission } from "../hooks/use-push-permission";
import { savePushPromptDismissed } from "../lib/push-prompt-storage";
import { settingsPushStyles as styles } from "../styles/settings-push.styles";
import { resolvePushPermissionAction } from "../utils/push-permission";

/**
 * Settings row of TICKET-052. It reports the OS state and either asks the
 * permission (never asked yet, or a denial the OS will prompt for again) or
 * hands over to the system settings, the only way to reverse a denial the OS
 * will not ask about anymore.
 */
export function SettingsPushNotifications() {
  const theme = useFormTheme();
  const { t } = useTranslation("notifications");
  const {
    state,
    canAskAgain,
    busy,
    requestPermission,
    openSettings,
  } = usePushPermission();

  const action = resolvePushPermissionAction(state, canAskAgain);
  const disabled = busy || action === "none";
  const stateText = t(`push.settings.state.${state}`);
  const hint =
    state === "denied" && action === "request"
      ? t("push.settings.hint.requestAgain")
      : t(`push.settings.hint.${state}`);

  function onPress() {
    // The user is already handling the permission from Settings; the one-time
    // explained prompt must not reappear on the next tab switch.
    void savePushPromptDismissed();

    if (action === "request") {
      void requestPermission();
      return;
    }

    if (action === "open-settings") openSettings();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t("push.settings.label")}: ${stateText}`}
      accessibilityHint={hint}
      accessibilityState={{ disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        settingsStyles.menuItem,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons
        name={
          state === "unavailable"
            ? "notifications-off-outline"
            : "notifications-outline"
        }
        size={20}
        color={theme.primary}
        accessible={false}
      />
      <View style={settingsStyles.menuLabel}>
        <ThemedText type="defaultSemiBold">
          {t("push.settings.label")}
        </ThemedText>
        <ThemedText style={[settingsStyles.helper, { color: theme.muted }]}>
          {stateText}
        </ThemedText>
      </View>
      {action === "none" ? null : (
        <Ionicons
          name={action === "open-settings" ? "open-outline" : "chevron-forward"}
          size={18}
          color={theme.muted}
          accessible={false}
        />
      )}
    </Pressable>
  );
}
