import type { AccountDeletionStatus } from "../types/account-deletion.types";
import { AccountDeletionError } from "./account-deletion.errors";

/** Trims and validates the uid; a blank id is an unauthenticated caller. */
export function requireAccountDeletionUid(value: unknown): string {
  const uid = typeof value === "string" ? value.trim() : "";

  if (uid.length === 0) throw new AccountDeletionError("SIGN_IN_REQUIRED");

  return uid;
}

/**
 * Converts any non-domain failure into `DELETE_FAILED` tagged with the stage.
 * A coded `AccountDeletionError` keeps its code because the stage already
 * decided it (for example `OWNED_GROUP` or `REAUTH_REQUIRED`).
 */
export async function runAccountDeletionStep<T>(
  step: string,
  run: () => Promise<T>,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AccountDeletionError) throw error;
    throw new AccountDeletionError("DELETE_FAILED", step, error);
  }
}

/**
 * Deletion waits for a settled ledger: any blocker keeps the account. An owned
 * group with other members needs an ownership transfer first, so it has its own
 * code even when a balance is also outstanding.
 */
export function assertAccountDeletionSettled(
  status: AccountDeletionStatus,
): void {
  if (status.blockers.length === 0) return;

  const ownsSharedGroup = status.blockers.some(
    (blocker) => blocker.kind === "owned-group",
  );

  throw new AccountDeletionError(
    ownsSharedGroup ? "OWNED_GROUP" : "BALANCE_NOT_SETTLED",
  );
}
