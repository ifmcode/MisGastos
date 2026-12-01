import type { IDeviceTokensRepository } from "../repositories/device-tokens.repository";
import type {
  DeviceTokenLocale,
  DeviceTokenPlatform,
  DeviceTokenRecord,
} from "../types/device-token.types";
import {
  isDeviceTokenLocale,
  isDeviceTokenPlatform,
  isExpoPushToken,
  normalizeDeviceTokenUid,
  normalizePushToken,
  resolveExpoProjectId,
} from "../utils/device-token";
import { DeviceTokenOperationError } from "./device-token.errors";
import {
  readRegisteredDeviceToken,
  saveRegisteredDeviceToken,
} from "./device-token-store";

export interface RegisterDeviceTokenInput {
  uid: string;
  token: string;
  platform: DeviceTokenPlatform;
  locale: DeviceTokenLocale;
  now: string;
}

export interface RevokeDeviceTokenInput {
  uid: string;
  token: string;
  now: string;
}

function requireUid(value: unknown): string {
  const uid = normalizeDeviceTokenUid(value);
  if (!uid) throw new DeviceTokenOperationError("SIGN_IN_REQUIRED");
  return uid;
}

function requireToken(value: unknown): string {
  const token = normalizePushToken(value);
  if (!token || !isExpoPushToken(token)) {
    throw new DeviceTokenOperationError("INVALID_DEVICE_TOKEN");
  }
  return token;
}

function requireTimestamp(value: unknown): string {
  const at = typeof value === "string" ? value.trim() : "";
  if (at.length === 0) {
    throw new DeviceTokenOperationError("INVALID_TIMESTAMP");
  }
  return at;
}

function buildRecord(input: RegisterDeviceTokenInput): DeviceTokenRecord {
  const uid = requireUid(input.uid);
  const token = requireToken(input.token);

  if (!isDeviceTokenPlatform(input.platform)) {
    throw new DeviceTokenOperationError("INVALID_PLATFORM");
  }

  if (!isDeviceTokenLocale(input.locale)) {
    throw new DeviceTokenOperationError("INVALID_LOCALE");
  }

  const now = requireTimestamp(input.now);

  return {
    uid,
    token,
    platform: input.platform,
    locale: input.locale,
    createdAt: now,
    lastSeenAt: now,
    revokedAt: null,
  };
}

/**
 * Device-token lifecycle. Registration is a fire-and-forget side effect of the
 * push permission flow; revocation is best-effort so a shared device stops
 * receiving the previous account's pushes without ever blocking the sign-out.
 */
export class DeviceTokensService {
  constructor(
    private readonly repository: IDeviceTokensRepository,
    /** Missing project id: the Expo Push Service cannot issue a token. */
    private readonly projectId: string | null = resolveExpoProjectId(),
  ) {}

  /** Validates, writes the token and remembers it for the logout revoke. */
  async register(
    input: RegisterDeviceTokenInput,
  ): Promise<DeviceTokenRecord | null> {
    const record = buildRecord(input);
    if (!this.projectId) return null;

    await this.repository.registerDeviceToken(record);
    await saveRegisteredDeviceToken(record.uid, record.token);

    return record;
  }

  /** Explicit revoke (Settings disconnect): stamps the token as revoked. */
  async revoke(input: RevokeDeviceTokenInput): Promise<void> {
    const uid = requireUid(input.uid);
    const token = requireToken(input.token);
    const now = requireTimestamp(input.now);

    await this.repository.revokeDeviceToken(uid, token, now);
  }

  /**
   * Logout path: reads the token this account persisted on the device and
   * revokes it. Never throws — a missing token, an offline device or a denied
   * write must not block signing out, and the in-app inbox keeps working.
   *
   * Returns whether the token was revoked, mainly for tests and telemetry.
   */
  async revokePushTokenOnLogout(ownerId: string): Promise<boolean> {
    const uid = normalizeDeviceTokenUid(ownerId);
    if (!uid) return false;

    try {
      const token = await readRegisteredDeviceToken(uid);
      if (!token) return false;

      await this.repository.revokeDeviceToken(
        uid,
        token,
        new Date().toISOString(),
      );
      // The local copy is kept on purpose: a write that was queued offline can
      // still be rejected after `signOut`, and the next session of that account
      // needs the token to retry the revoke. Registering again overwrites it.
      return true;
    } catch {
      return false;
    }
  }
}
