import type { GroupDebt } from "./group-balance.types";

/**
 * What the viewer can do with one debt row. `none` keeps the row read-only for
 * participants who are not one of its two sides.
 */
export type GroupDebtAction = "settle" | "write-off" | "none";

/** Input of the orphan-debt confirmation: the row already owns its labels. */
export interface GroupDebtWriteOffRequest {
  debt: GroupDebt;
  /** Display name of the deleted counterparty, resolved by the row. */
  counterpartyName: string;
  /** Already formatted amount and currency of the full debt. */
  amountLabel: string;
}
