/** Domain failures of the pure export pipeline. The UI translates the code. */
export type ExportServiceErrorCode =
  | "INVALID_RANGE"
  | "NO_DATA"
  | "WALLET_NOT_FOUND";

/**
 * A validation failure of the export selection. It lives with the pure utils
 * that raise it, so the utils never depend on the service layer.
 */
export class ExportServiceError extends Error {
  readonly code: ExportServiceErrorCode;

  constructor(code: ExportServiceErrorCode) {
    super(code);
    this.name = "ExportServiceError";
    this.code = code;
  }
}
