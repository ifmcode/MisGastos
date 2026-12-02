import { StyleSheet } from "react-native";

export const settingsPalette = {
  danger: "#DC3545",
  onDanger: "#FFFFFF",
} as const;

export const settingsStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  title: {
    marginBottom: 24,
  },
  profileSection: {
    marginBottom: 16,
  },
  menu: {
    gap: 12,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuLabel: {
    flex: 1,
  },
  menuItemPressed: {
    opacity: 0.75,
  },
  helper: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  languageItem: {
    alignItems: "flex-start",
  },
  languageContent: {
    flex: 1,
    gap: 8,
  },
  languageOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoutSection: {
    gap: 8,
  },
  logoutBusy: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  logoutButton: {
    backgroundColor: settingsPalette.danger,
    minHeight: 48,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutButtonDisabled: {
    opacity: 0.5,
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    color: settingsPalette.onDanger,
    fontSize: 16,
    fontWeight: "600",
  },
  dangerZone: {
    marginTop: 32,
    gap: 8,
  },
  dangerTitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
