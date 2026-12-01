/** Stable codes; the UI translates them and the service never returns prose. */
export type DeviceTokenOperationCode =
  | "SIGN_IN_REQUIRED"
  | "INVALID_DEVICE_TOKEN"
  | "INVALID_PLATFORM"
  | "INVALID_LOCALE"
  | "INVALID_TIMESTAMP";

export class DeviceTokenOperationError extends Error {
  readonly code: DeviceTokenOperationCode;

  constructor(code: DeviceTokenOperationCode) {
    super(code);
    this.name = "DeviceTokenOperationError";
    this.code = code;
  }
}
