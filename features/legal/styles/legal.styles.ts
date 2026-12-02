import { StyleSheet } from "react-native";

/** Layout tokens of the legal screens; colours come from `useFormTheme`. */
export const legalPalette = {
  minTouchTarget: 44,
  iconSize: 20,
  externalIconSize: 18,
} as const;

export const legalStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    width: legalPalette.minTouchTarget,
    height: legalPalette.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: legalPalette.minTouchTarget / 2,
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
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  rowGroup: {
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: legalPalette.minTouchTarget,
  },
  rowPressed: {
    opacity: 0.75,
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  rowDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
  },

  body: {
    gap: 14,
  },
  bodyParagraph: {
    fontSize: 15,
    lineHeight: 22,
  },
  bodyHeading: {
    marginTop: 8,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  bullet: {
    fontSize: 15,
    lineHeight: 22,
  },
  tableCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  tableRow: {
    gap: 4,
  },
  identityRow: {
    gap: 2,
  },
  draftCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  hubLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: legalPalette.minTouchTarget,
    paddingHorizontal: 8,
    marginTop: 12,
  },
  hubLinkText: {
    fontSize: 13,
    lineHeight: 18,
    textDecorationLine: "underline",
  },
  footer: {
    width: "100%",
    maxWidth: 340,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
  },
  footerPlain: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  footerLink: {
    minHeight: legalPalette.minTouchTarget,
    minWidth: legalPalette.minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 18,
    textDecorationLine: "underline",
  },
  footerDivider: {
    width: 1,
    height: 14,
  },
  footerError: {
    width: "100%",
    textAlign: "center",
  },
});
