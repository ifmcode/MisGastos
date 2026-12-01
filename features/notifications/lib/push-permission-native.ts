import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { resolveExpoProjectId } from "../utils/device-token";
import {
  resolvePushPermissionState,
  type PushPermissionState,
} from "../utils/push-permission";

/** iOS asks with alert and sound; the badge stays out of scope for this ticket. */
const IOS_REQUEST = {
  ios: { allowAlert: true, allowBadge: false, allowSound: true },
} as const;

/** What the UI needs: the folded state plus the OS prompt availability. */
export interface PushPermissionSnapshot {
  state: PushPermissionState;
  canAskAgain: boolean;
}

function readPlatformInput() {
  return {
    projectId: resolveExpoProjectId(),
    isDevice: Device.isDevice,
    platform: Platform.OS,
  };
}

function isPushSupported({ projectId, isDevice, platform }: ReturnType<
  typeof readPlatformInput
>): boolean {
  return Boolean(projectId) && isDevice && platform !== "web";
}

/**
 * Folds one native answer into the snapshot. A state with no way to ask again
 * (or no push at all) reports `canAskAgain: false`, so the UI never promises a
 * dialog the system will skip.
 */
function toSnapshot(
  input: ReturnType<typeof readPlatformInput>,
  permissions: Notifications.NotificationPermissionsStatus,
): PushPermissionSnapshot {
  const state = resolvePushPermissionState({
    ...input,
    status: permissions.status,
    canAskAgain: permissions.canAskAgain,
  });

  return {
    state,
    canAskAgain: state === "unavailable" ? false : permissions.canAskAgain,
  };
}

export async function readPushPermissionState(): Promise<PushPermissionSnapshot> {
  const input = readPlatformInput();
  if (!isPushSupported(input)) return { state: "unavailable", canAskAgain: false };

  try {
    const permissions = await Notifications.getPermissionsAsync();
    return toSnapshot(input, permissions);
  } catch {
    return { state: "unavailable", canAskAgain: false };
  }
}

export async function requestPushPermissionState(): Promise<PushPermissionSnapshot> {
  const input = readPlatformInput();
  if (!isPushSupported(input)) return { state: "unavailable", canAskAgain: false };

  try {
    const permissions =
      await Notifications.requestPermissionsAsync(IOS_REQUEST);
    return toSnapshot(input, permissions);
  } catch {
    // The OS refused to answer: treat it as blocked so Settings points to the
    // system screen instead of retrying the prompt forever.
    return { state: "denied", canAskAgain: false };
  }
}
