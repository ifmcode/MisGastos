import { StyleSheet } from "react-native";

/**
 * Layout only: the tag colours come from `useFormTheme` so light and dark mode
 * share the same composition.
 */
export const deletedAccountTagStyles = StyleSheet.create({
  tag: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
});
