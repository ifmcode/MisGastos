import { StyleSheet } from "react-native";

/**
 * Layout tokens of the export screen. Colours always come from `useFormTheme`;
 * the palette only carries sizes and the web content width.
 */
export const exportPalette = {
  minTouchTarget: 44,
  iconSize: 20,
  contentMaxWidth: 720,
  sheetRadius: 14,
  segmentedRadius: 12,
} as const;

export const exportStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  content: {
    width: "100%",
    maxWidth: exportPalette.contentMaxWidth,
    alignSelf: "center",
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    width: exportPalette.minTouchTarget,
    height: exportPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: exportPalette.minTouchTarget / 2,
  },
  pressed: {
    opacity: 0.6,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  headerDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 23,
  },
  sectionDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  segmented: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    borderWidth: 1,
    borderRadius: exportPalette.segmentedRadius,
  },
  segmentedOption: {
    flex: 1,
    minHeight: exportPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: exportPalette.segmentedRadius - 3,
  },
  segmentedOptionPressed: {
    opacity: 0.75,
  },
  segmentedOptionDisabled: {
    opacity: 0.5,
  },
  segmentedLabel: {
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
  },
  helper: {
    fontSize: 13,
    lineHeight: 18,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fieldTrigger: {
    flex: 1,
    minHeight: exportPalette.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  fieldTriggerPressed: {
    opacity: 0.75,
  },
  fieldValue: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
  },
  clearButton: {
    width: exportPalette.minTouchTarget,
    height: exportPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    minHeight: exportPalette.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryPressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  primaryText: {
    fontSize: 15,
    lineHeight: 20,
  },
  secondaryButton: {
    minHeight: exportPalette.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryPressed: {
    opacity: 0.75,
  },
  secondaryText: {
    fontSize: 15,
    lineHeight: 20,
  },
  successHint: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  feedbackRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  note: {
    borderWidth: 1,
    borderRadius: exportPalette.sheetRadius,
    padding: 16,
    gap: 8,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  noteTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
