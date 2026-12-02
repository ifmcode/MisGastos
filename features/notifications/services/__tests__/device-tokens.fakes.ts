import type { IDeviceTokensRepository } from "../../repositories/device-tokens.repository";
import type { DeviceTokenRecord } from "../../types/device-token.types";

/** In-memory repository: the service is tested without Firestore. */
export class FakeDeviceTokensRepository implements IDeviceTokensRepository {
  registered: DeviceTokenRecord[] = [];
  revoked: Array<{ uid: string; token: string; at: string }> = [];
  deleted: Array<{ uid: string; token: string }> = [];
  failure: Error | null = null;

  async registerDeviceToken(record: DeviceTokenRecord): Promise<void> {
    if (this.failure) throw this.failure;
    this.registered.push(record);
  }

  async revokeDeviceToken(
    uid: string,
    token: string,
    at: string,
  ): Promise<void> {
    if (this.failure) throw this.failure;
    this.revoked.push({ uid, token, at });
  }

  async deleteDeviceToken(uid: string, token: string): Promise<void> {
    if (this.failure) throw this.failure;
    this.deleted.push({ uid, token });
  }
}
