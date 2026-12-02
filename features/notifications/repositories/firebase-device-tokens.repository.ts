import type { DeviceTokenRecord } from "../types/device-token.types";
import {
  deleteDeviceTokenOperation,
  registerDeviceTokenOperation,
  revokeDeviceTokenOperation,
} from "./device-tokens.operations";
import type { IDeviceTokensRepository } from "./device-tokens.repository";

export class FirebaseDeviceTokensRepository
  implements IDeviceTokensRepository
{
  registerDeviceToken(record: DeviceTokenRecord): Promise<void> {
    return registerDeviceTokenOperation(record);
  }

  revokeDeviceToken(uid: string, token: string, at: string): Promise<void> {
    return revokeDeviceTokenOperation(uid, token, at);
  }

  deleteDeviceToken(uid: string, token: string): Promise<void> {
    return deleteDeviceTokenOperation(uid, token);
  }
}
