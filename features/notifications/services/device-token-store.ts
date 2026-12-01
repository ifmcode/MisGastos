import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Last Expo token registered on this device for one account. The token is the
 * only value needed to revoke it on logout; the project id and permission come
 * from the OS, never from here.
 */
export const DEVICE_TOKEN_KEY_PREFIX = "misgastos.push.deviceToken.";

export function deviceTokenStorageKey(uid: string): string {
  return `${DEVICE_TOKEN_KEY_PREFIX}${uid}`;
}

/**
 * Persists the token after a successful registration. Storage failures are
 * swallowed: a device without the persisted copy still registers and still
 * receives pushes, only the best-effort revoke on logout is skipped.
 */
export async function saveRegisteredDeviceToken(
  uid: string,
  token: string,
): Promise<void> {
  try {
    await AsyncStorage.setItem(deviceTokenStorageKey(uid), token);
  } catch {
    return;
  }
}

/** Reads the persisted token; missing or broken storage resolves to `null`. */
export async function readRegisteredDeviceToken(
  uid: string,
): Promise<string | null> {
  try {
    const token = await AsyncStorage.getItem(deviceTokenStorageKey(uid));
    return typeof token === "string" && token.trim().length > 0 ? token : null;
  } catch {
    return null;
  }
}

/** Drops the persisted token after a successful revoke; safe to call twice. */
export async function clearRegisteredDeviceToken(uid: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(deviceTokenStorageKey(uid));
  } catch {
    return;
  }
}
