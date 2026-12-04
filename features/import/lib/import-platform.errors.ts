/** Stable codes for the platform-only failures of the file picker. */
export type ImportPlatformErrorCode = "PICK_FAILED" | "READ_FAILED";

/**
 * A file-picker or file-read failure. The UI translates `code`; the platform
 * modules never own user-facing copy.
 */
export class ImportPlatformError extends Error {
  readonly code: ImportPlatformErrorCode;

  constructor(code: ImportPlatformErrorCode) {
    super(code);
    this.name = "ImportPlatformError";
    this.code = code;
  }
}
