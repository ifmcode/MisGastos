import type { AccountDeletionStatus } from "../types/account-deletion.types";

/**
 * Deletion no longer depends on a settled ledger (TICKET-087): pending 1:1 and
 * group balances do not block the erasure. The legacy status shape is kept so
 * the current screen compiles, always ready and with no blockers.
 */
export function loadAccountDeletionStatus(): AccountDeletionStatus {
  return { settled: true, blockers: [] };
}
