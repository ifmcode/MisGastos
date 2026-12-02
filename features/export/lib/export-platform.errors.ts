/** Codes for the platform-only failures of the share and print flows. */
export type ExportPlatformErrorCode =
  | "SHARE_UNAVAILABLE"
  | "SHARE_FAILED"
  | "DOWNLOAD_FAILED"
  | "PRINT_BLOCKED"
  | "PRINT_FAILED";

/**
 * A share/download/print failure. The UI translates `code`; the platform
 * modules never own user-facing copy.
 */
export class ExportPlatformError extends Error {
  readonly code: ExportPlatformErrorCode;

  constructor(code: ExportPlatformErrorCode) {
    super(code);
    this.name = "ExportPlatformError";
    this.code = code;
  }
}
