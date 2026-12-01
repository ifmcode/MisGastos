import { resolveExpoProjectId } from "../utils/device-token";
import { FirebaseDeviceTokensRepository } from "../repositories/firebase-device-tokens.repository";
import { DeviceTokensService } from "./device-tokens.service";

let deviceTokensServiceInstance: DeviceTokensService | null = null;

export function getDeviceTokensService(): DeviceTokensService {
  if (!deviceTokensServiceInstance) {
    deviceTokensServiceInstance = new DeviceTokensService(
      new FirebaseDeviceTokensRepository(),
      resolveExpoProjectId(),
    );
  }

  return deviceTokensServiceInstance;
}

/**
 * Sign-out hook for `auth.factory`. Resolves whether the token was revoked is
 * irrelevant here: the AuthService call is best-effort and never blocks the
 * logout, so this adapter only awaits the attempt.
 */
export async function revokeDeviceTokenOnLogout(
  ownerId: string,
): Promise<void> {
  await getDeviceTokensService().revokePushTokenOnLogout(ownerId);
}
