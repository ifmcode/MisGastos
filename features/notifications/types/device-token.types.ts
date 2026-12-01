/** OS families the Expo Push Service accepts. */
export type DeviceTokenPlatform = "ios" | "android";

/** Locale stored with the token so the sending function localizes the body. */
export type DeviceTokenLocale = "es" | "en";

/**
 * One document per device token, never per user: a user can sign in on several
 * devices, so each device carries its own `revokedAt` lifecycle.
 *
 * The document id is `${uid}__${token}` (see `buildDeviceTokenId`), which keeps
 * the token owner-scoped: the same device signing into another account writes a
 * different id and can never overwrite the previous account's row, while the
 * previous account's row stays revoked instead of silently re-activating.
 *
 * Reads are denied to every client: only the sending Cloud Function lists and
 * updates these documents with the Admin SDK.
 */
export interface DeviceTokenRecord {
  uid: string;
  token: string;
  platform: DeviceTokenPlatform;
  locale: DeviceTokenLocale;
  createdAt: string;
  lastSeenAt: string;
  revokedAt: string | null;
}
