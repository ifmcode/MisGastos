import AsyncStorage from "@react-native-async-storage/async-storage";

const PUSH_PROMPT_DISMISSED_KEY = "misgastos.push.permissionPromptDismissed";

/**
 * The explained push prompt is dismissible once per install. Storage failures
 * only mean the prompt may be shown again on the next launch; they must never
 * break the app or the in-app inbox.
 */
export async function readPushPromptDismissed(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(PUSH_PROMPT_DISMISSED_KEY);
    return stored === "true";
  } catch {
    return false;
  }
}

export async function savePushPromptDismissed(): Promise<void> {
  try {
    await AsyncStorage.setItem(PUSH_PROMPT_DISMISSED_KEY, "true");
  } catch {
    // Best-effort: a failed write only allows a second prompt.
  }
}
