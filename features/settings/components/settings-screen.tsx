import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { SettingsPushNotifications } from "@/features/notifications/components/settings-push-notifications";
import { SyncStatusBlock } from "@/features/sync/components/sync-status-block";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { settingsStyles as styles } from "../styles/settings.styles";
import { SettingsDangerZone } from "./settings-danger-zone";
import { SettingsExportLink } from "./settings-export-link";
import { SettingsImportLink } from "./settings-import-link";
import { SettingsLanguageSelector } from "./settings-language-selector";
import { SettingsLegalLinks } from "./settings-legal-links";
import { SettingsLogoutSection } from "./settings-logout-section";
import { SettingsProfileLink } from "./settings-profile-link";
import { SettingsSharedExpenseToggle } from "./settings-shared-expense-toggle";
import { SettingsThemeToggle } from "./settings-theme-toggle";

export function SettingsScreen() {
  const router = useRouter();
  const theme = useFormTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation("settings");

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText type="title" style={styles.title}>
          {t("title")}
        </ThemedText>

        <View style={styles.profileSection}>
          <SettingsProfileLink />
        </View>

        <View style={styles.menu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("manageCategories")}
            onPress={() => router.push("/categories")}
            style={[
              styles.menuItem,
              { borderColor: theme.border, backgroundColor: theme.surface },
            ]}
          >
            <Ionicons
              name="pricetags-outline"
              size={20}
              color={theme.primary}
            />
            <ThemedText type="defaultSemiBold" style={styles.menuLabel}>
              {t("categories")}
            </ThemedText>
            <Ionicons name="chevron-forward" size={18} color={theme.muted} />
          </Pressable>

          <SettingsThemeToggle />
          <SettingsLanguageSelector />
          <SettingsExportLink />
          <SettingsImportLink />
          <SettingsPushNotifications />
          <SettingsSharedExpenseToggle />
          <SyncStatusBlock />
          <SettingsLegalLinks />
        </View>

        <SettingsLogoutSection />
        <SettingsDangerZone />
      </ScrollView>
    </ThemedView>
  );
}
