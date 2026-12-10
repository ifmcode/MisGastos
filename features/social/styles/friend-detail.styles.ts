import { StyleSheet } from "react-native";

/**
 * Layout only: every colour comes from `useFormTheme`, so light and dark mode
 * share the same composition.
 */
export const friendDetailStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    gap: 18,
  },

  // Header
  header: {
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  title: {
    flexShrink: 1,
    fontSize: 26,
    lineHeight: 32,
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -12,
  },
  removeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  balances: {
    gap: 2,
  },
  balanceLine: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },

  // Deleted-account notice (TICKET-091)
  deletedNotice: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },

  // Orphan debt (TICKET-087)
  orphanCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  orphanRow: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    minHeight: 44,
  },
  orphanActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  orphanAction: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    minHeight: 44,
    minWidth: 44,
  },
  orphanActionText: {
    fontSize: 13,
    fontWeight: "700",
  },

  // Shared interaction states
  actionDisabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
});
