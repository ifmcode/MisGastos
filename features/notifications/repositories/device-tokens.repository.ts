import type { DeviceTokenRecord } from "../types/device-token.types";

/**
 * Device-token writes have no reads and no joins: each call either registers
 * one token or revokes it. Rules deny `get`/`list`, so a register cannot check
 * existence first; it tries the create and falls back to an update.
 */
export interface IDeviceTokensRepository {
  /** Idempotent: creates the owner's token or refreshes its heartbeat. */
  registerDeviceToken(record: DeviceTokenRecord): Promise<void>;

  /** Stamps `revokedAt` and `lastSeenAt`; a missing document is a no-op. */
  revokeDeviceToken(uid: string, token: string, at: string): Promise<void>;

  /** Account purge: hard-deletes the document; a missing one is a no-op. */
  deleteDeviceToken(uid: string, token: string): Promise<void>;
}
