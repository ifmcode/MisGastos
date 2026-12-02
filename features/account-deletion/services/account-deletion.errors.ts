import type { AccountDeletionErrorCode } from "../types/account-deletion.types";

/**
 * Domain failure of the account purge. `code` is the stable value the UI
 * translates; `step` names the internal stage that failed (useful for telemetry)
 * and `cause` keeps the original error for diagnostics only.
 */
export class AccountDeletionError extends Error {
  readonly code: AccountDeletionErrorCode;
  readonly step: string | undefined;
  override readonly cause: unknown;

  constructor(
    code: AccountDeletionErrorCode,
    step?: string,
    cause?: unknown,
  ) {
    super(code, cause === undefined ? undefined : { cause });
    this.name = "AccountDeletionError";
    this.code = code;
    this.step = step;
    this.cause = cause;
  }
}
