import { StyleSheet } from "react-native";

/** Layout tokens of the deletion screen; colours come from `useFormTheme`. */
export const accountDeletionPalette = {
  minTouchTarget: 44,
  iconSize: 20,
  checkSize: 26,
} as const;

export const accountDeletionStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    width: accountDeletionPalette.minTouchTarget,
    height: accountDeletionPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: accountDeletionPalette.minTouchTarget / 2,
  },
  pressed: {
    opacity: 0.6,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  blockerRow: {
    gap: 10,
  },
  blockerMain: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  blockerContent: {
    flex: 1,
    gap: 2,
  },
  actionColumn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  blockerName: {
    fontSize: 16,
    lineHeight: 22,
  },
  blockerMeta: {
    fontSize: 13,
    lineHeight: 18,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  readyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  readyContent: {
    flex: 1,
    gap: 2,
  },
  readyTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  readyBody: {
    fontSize: 13,
    lineHeight: 18,
  },
  reauthOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reauthOption: {
    minHeight: accountDeletionPalette.minTouchTarget,
    minWidth: accountDeletionPalette.minTouchTarget,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  reauthOptionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    minHeight: accountDeletionPalette.minTouchTarget,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  warning: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: 12,
    padding: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    gap: 8,
  },
  busy: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  deleteButton: {
    minHeight: 48,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonDisabled: {
    opacity: 0.5,
  },
  deleteButtonPressed: {
    opacity: 0.8,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: "600",
  },
  disabledHint: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  successCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  successHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  successTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  successBody: {
    fontSize: 14,
    lineHeight: 20,
  },
});
