import type {
  DeviceTokenLocale,
  DeviceTokenPlatform,
  DeviceTokenRecord,
} from "../types/device-token.types";

/**
 * Both prefixes are valid Expo push tokens: `ExponentPushToken[...]` is the
 * legacy form still returned by some projects and `ExpoPushToken[...]` the
 * current one. Anything else is not a token the Expo Push Service can deliver.
 */
const EXPO_PUSH_TOKEN_PATTERN =
  /^(?:ExponentPushToken|ExpoPushToken)\[[^\]\s]+\]$/;

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Normalizes a uid; `null` when it is missing or blank after the trim. */
export function normalizeDeviceTokenUid(value: unknown): string | null {
  const uid = normalizeText(value);
  return uid.length > 0 ? uid : null;
}

/** Normalizes an Expo token; `null` when it is missing or blank. */
export function normalizePushToken(value: unknown): string | null {
  const token = normalizeText(value);
  return token.length > 0 ? token : null;
}

/** Accepts `ExponentPushToken[...]` and `ExpoPushToken[...]`, nothing else. */
export function isExpoPushToken(value: unknown): value is string {
  return EXPO_PUSH_TOKEN_PATTERN.test(normalizeText(value));
}

/**
 * The EAS project id is required for `getExpoPushTokenAsync`. A missing or
 * blank value means the app cannot obtain a token yet, so the data layer must
 * not register one.
 */
export function normalizeExpoProjectId(value: unknown): string | null {
  const projectId = normalizeText(value);
  return projectId.length > 0 ? projectId : null;
}

/** Reads the project id from the public Expo env at call time. */
export function resolveExpoProjectId(): string | null {
  return normalizeExpoProjectId(process.env.EXPO_PUBLIC_EAS_PROJECT_ID);
}

export function isDeviceTokenPlatform(
  value: unknown,
): value is DeviceTokenPlatform {
  return value === "ios" || value === "android";
}

export function isDeviceTokenLocale(value: unknown): value is DeviceTokenLocale {
  return value === "es" || value === "en";
}

/** A uid guard: non-empty after the trim; the owner of every token row. */
export function isDeviceTokenUid(value: unknown): value is string {
  return normalizeDeviceTokenUid(value) !== null;
}

/** A token guard: non-empty string; `isExpoPushToken` validates its shape. */
export function isDeviceTokenToken(value: unknown): value is string {
  return normalizePushToken(value) !== null;
}

/**
 * Owner-scoped document id. A uid and a token cannot contain `/`, so the pair
 * stays a valid Firestore path and the same device on a different account gets
 * its own document.
 */
export function buildDeviceTokenId(uid: string, token: string): string {
  return `${uid.trim()}__${token.trim()}`;
}

/**
 * Create shape. `revokedAt` is always written as `null`: the rules reject a
 * create that claims a revoked token, and a re-registration is an update.
 */
export function toDeviceTokenCreateData(
  record: DeviceTokenRecord,
): Record<string, unknown> {
  return {
    uid: record.uid,
    token: record.token,
    platform: record.platform,
    locale: record.locale,
    createdAt: record.createdAt,
    lastSeenAt: record.lastSeenAt,
    revokedAt: null,
  };
}

/**
 * Re-registration shape. The rules deny client reads, so the create path does
 * not `get` first: a failed create (already exists) falls back to this update,
 * which refreshes the heartbeat, the locale and un-revokes the token of the
 * current owner. `createdAt`, `uid` and `token` stay immutable.
 */
export function toDeviceTokenUpdateData(
  record: DeviceTokenRecord,
): Record<string, unknown> {
  return {
    locale: record.locale,
    lastSeenAt: record.lastSeenAt,
    revokedAt: null,
  };
}
