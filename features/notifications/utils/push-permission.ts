/**
 * Push permission state of TICKET-052. The OS reports three states; this module
 * folds them into the four the UI needs, without importing `expo-notifications`
 * so every branch stays unit-testable.
 */
export type PushPermissionState =
  | "granted"
  | "denied"
  | "undetermined"
  | "unavailable";

/** What the Settings row and the explained prompt may do in each state. */
export type PushPermissionAction = "request" | "open-settings" | "none";

/** OS families the Expo Push Service accepts. */
export type PushPlatform = "ios" | "android";

export interface ResolvePushPermissionStateInput {
  /** `expo-notifications` status: `granted`, `denied` or `undetermined`. */
  status: string | null | undefined;
  /**
   * Whether the OS would still show its prompt. A permission the system blocks
   * with no second prompt is a denial even if the app never asked.
   */
  canAskAgain: boolean | null | undefined;
  /** Missing EAS project id: the Expo Push Service cannot issue a token. */
  projectId: string | null;
  /** Simulators have no push capability. */
  isDevice: boolean;
  /** `Platform.OS`. Web has no OS-level push in this app. */
  platform: string | null | undefined;
}

/**
 * Folds the OS permission into the UI state. `unavailable` wins over the OS
 * status: without a project id, a physical device or a native platform there is
 * nothing to register and nothing to explain beyond "not available".
 */
export function resolvePushPermissionState({
  status,
  canAskAgain,
  projectId,
  isDevice,
  platform,
}: ResolvePushPermissionStateInput): PushPermissionState {
  if (!projectId || platform === "web" || isDevice === false) {
    return "unavailable";
  }

  if (status === "granted") return "granted";
  if (status === "denied") return "denied";

  // `undetermined` (or an unknown status) still offers the prompt unless the OS
  // reports that it will not show it again.
  return canAskAgain === false ? "denied" : "undetermined";
}

export interface ShouldPromptPushPermissionInput {
  state: PushPermissionState;
  /**
   * Whether the OS would still show its prompt. Defaults to `false`, so a
   * caller that forgets it never promises a dialog the system would skip.
   */
  canAskAgain?: boolean;
  /** The user already dismissed the explained prompt once. */
  dismissed: boolean;
}

/**
 * The explained prompt appears once, while the OS can still ask: never asked
 * yet, or denied with a second prompt still available.
 */
export function shouldPromptPushPermission({
  state,
  canAskAgain = false,
  dismissed,
}: ShouldPromptPushPermissionInput): boolean {
  if (dismissed) return false;

  return state === "undetermined" || (state === "denied" && canAskAgain);
}

/**
 * `request` asks the OS; `open-settings` hands over to the system screen, which
 * is the only way to re-enable a denial the OS will not ask again for;
 * `unavailable` has no action.
 */
export function resolvePushPermissionAction(
  state: PushPermissionState,
  canAskAgain = false,
): PushPermissionAction {
  if (state === "undetermined") return "request";
  if (state === "denied") return canAskAgain ? "request" : "open-settings";
  if (state === "granted") return "open-settings";
  return "none";
}

/** `null` for any OS that expo-notifications cannot deliver to. */
export function resolvePushPlatform(
  os: string | null | undefined,
): PushPlatform | null {
  if (os === "ios") return "ios";
  if (os === "android") return "android";
  return null;
}
