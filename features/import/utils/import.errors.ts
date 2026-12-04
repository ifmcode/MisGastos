/** Stable, translation-ready codes. Services never return user-facing text. */
export type ImportErrorCode =
  | "MISSING_SHEET"
  | "INVALID_SHEET_ORDER"
  | "INVALID_TITLE"
  | "INVALID_HEADER"
  | "INVALID_ROW"
  | "INVALID_MONEY"
  | "INVALID_DATE"
  | "INVALID_CURRENCY"
  | "INVALID_FORMAT_VERSION"
  | "INVALID_SETTINGS"
  | "UNSUPPORTED_VERSION"
  | "DUPLICATE_ID"
  | "WALLET_CURRENCY_CONFLICT"
  | "CURRENCY_MISMATCH"
  | "CATEGORY_TYPE_MISMATCH"
  | "AMBIGUOUS_WALLET"
  | "AMBIGUOUS_CATEGORY"
  | "MISSING_WALLET"
  | "MISSING_CATEGORY"
  | "INVALID_SNAPSHOT"
  | "EMPTY_WORKBOOK"
  | "FILE_UNREADABLE"
  | "OWNER_REQUIRED";

export interface ImportErrorOptions {
  /** 1-based workbook/source row. */
  row?: number;
  details?: string;
  cause?: unknown;
}

/**
 * Domain error of the whole read/validation pipeline. Any thrown `ImportError`
 * aborts the read: nothing is written.
 */
export class ImportError extends Error {
  readonly code: ImportErrorCode;
  readonly row?: number;
  readonly details?: string;

  constructor(code: ImportErrorCode, options: ImportErrorOptions = {}) {
    super(options.details ? `${code}: ${options.details}` : code, {
      cause: options.cause,
    });
    this.name = "ImportError";
    this.code = code;
    this.row = options.row;
    this.details = options.details;
  }
}

export function isImportError(value: unknown): value is ImportError {
  return value instanceof ImportError;
}

/** Repository errors expose a stable `code`; fall back when they do not. */
export function readErrorCode(value: unknown, fallback = "WRITE_FAILED"): string {
  if (typeof value !== "object" || value === null) return fallback;

  const candidate = value as { code?: unknown };
  return typeof candidate.code === "string" && candidate.code.length > 0
    ? candidate.code
    : fallback;
}
