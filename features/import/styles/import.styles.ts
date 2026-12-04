import { StyleSheet } from "react-native";

/**
 * Layout tokens of the import screen. Colours always come from `useFormTheme`;
 * the palette only carries sizes and the web content width.
 */
export const importPalette = {
  minTouchTarget: 44,
  iconSize: 20,
  contentMaxWidth: 720,
  cardRadius: 14,
  inputRadius: 12,
  statMinWidth: 96,
} as const;

export const importStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  content: {
    width: "100%",
    maxWidth: importPalette.contentMaxWidth,
    alignSelf: "center",
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    width: importPalette.minTouchTarget,
    height: importPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: importPalette.minTouchTarget / 2,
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
  card: {
    borderWidth: 1,
    borderRadius: importPalette.cardRadius,
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 18,
  },
  sourceList: {
    gap: 8,
  },
  sourceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sourceText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  note: {
    borderWidth: 1,
    borderRadius: importPalette.cardRadius,
    padding: 16,
    gap: 8,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
  },
  primaryButton: {
    minHeight: importPalette.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
  },
  secondaryButton: {
    minHeight: importPalette.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statCard: {
    flexGrow: 1,
    minWidth: importPalette.statMinWidth,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  infoList: {
    gap: 6,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  infoLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  infoValue: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "right",
  },
  choiceGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  choiceButton: {
    minHeight: importPalette.minTouchTarget,
    minWidth: importPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choiceLabel: {
    fontSize: 14,
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderRadius: importPalette.inputRadius,
    minHeight: importPalette.minTouchTarget,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  entityList: {
    gap: 12,
  },
  entityRow: {
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  entityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  entityName: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
  },
  entityMeta: {
    fontSize: 12,
    lineHeight: 16,
  },
  entityHint: {
    fontSize: 12,
    lineHeight: 16,
  },
  warningCard: {
    gap: 8,
  },
  warningRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  warningTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  warningList: {
    gap: 6,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  resultTitle: {
    flex: 1,
    fontSize: 17,
    lineHeight: 23,
  },
  resultText: {
    fontSize: 13,
    lineHeight: 18,
  },
  resultGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  resultColumn: {
    flexGrow: 1,
    minWidth: 160,
    gap: 6,
  },
  resultColumnTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  resultLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  resultValue: {
    fontSize: 13,
    lineHeight: 18,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
