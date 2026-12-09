import { StyleSheet } from "react-native";

import { absoluteFill } from "@/shared/styles/absolute-fill";

/** Layout of the successor section and its picker; colours come from theme. */
export const accountDeletionSuccessorsPalette = {
  iconSize: 20,
  backdrop: "rgba(17, 24, 28, 0.5)",
} as const;

export const accountDeletionSuccessorsStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowMain: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 16,
    lineHeight: 22,
  },
  rowMeta: {
    fontSize: 13,
    lineHeight: 18,
  },
  rowAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rowActionText: {
    fontSize: 14,
    fontWeight: "600",
  },

  overlay: {
    ...absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    zIndex: 30,
  },
  backdrop: {
    ...absoluteFill,
    backgroundColor: accountDeletionSuccessorsPalette.backdrop,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "80%",
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.25)",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  helper: {
    fontSize: 13,
    lineHeight: 18,
  },
  list: {
    flexShrink: 1,
    maxHeight: 380,
  },
  listContent: {
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    flex: 1,
  },
  optionName: {
    fontSize: 15,
  },
  optionMeta: {
    fontSize: 13,
    marginTop: 2,
  },
});
