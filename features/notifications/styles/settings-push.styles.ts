import { StyleSheet } from "react-native";

/**
 * Layout only for the Settings push row: the shared `settings.styles.ts` owns
 * the row shape, this module adds the pressed and disabled feedback.
 */
export const settingsPushStyles = StyleSheet.create({
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
