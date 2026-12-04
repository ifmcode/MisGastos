import { CurrencyCode } from "@/shared/constants/currencies";
import { BaseEntity } from "@/shared/types/common.types";

export type TransactionType = "expense" | "income";

export interface Transaction extends BaseEntity {
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  walletId: string;
  /** Display name kept when the wallet was permanently deleted. */
  walletName?: string;
  categoryId: string;
  concept: string;
  notes?: string;
  /** Calendar date stored as YYYY-MM-DD to avoid timezone shifts. */
  date: string;
  ownerId: string;
  /** Optimistic-concurrency counter: creates write 0, updates add one. */
  revision: number;
  /** Linked `sharedExpenses` record. Only expense movements can carry one. */
  sharedExpenseId?: string;
  /** Linked `groupExpenses` record. Only expense movements can carry one. */
  groupExpenseId?: string;
  /** Linked `settlements` record. Only income movements can carry one. */
  settlementId?: string;
  /** Linked `groupSettlements` record. Only income movements can carry one. */
  groupSettlementId?: string;
  /** Soft-delete marker; linked movements are never hard-deleted. */
  deletedAt: string | null;
}

export interface CreateTransactionDto {
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  walletId: string;
  categoryId: string;
  concept: string;
  notes?: string;
  date: string;
  /** Ignored unless `type` is `expense`; the mapper drops it otherwise. */
  sharedExpenseId?: string;
  /** Ignored unless `type` is `expense`; the mapper drops it otherwise. */
  groupExpenseId?: string;
  /** Ignored unless `type` is `income`; the mapper drops it otherwise. */
  settlementId?: string;
  /** Ignored unless `type` is `income`; the mapper drops it otherwise. */
  groupSettlementId?: string;
  /** Optional soft-delete stamp; new movements default to `null`. */
  deletedAt?: string | null;
  /** Client-generated id so an offline create can be referenced before sync. */
  id?: string;
  /**
   * Import-only: when the provided id belongs to a soft-deleted document, the
   * operation restores it instead of failing the Firestore revision rules.
   */
  restoreDeleted?: boolean;
}

export type UpdateTransactionDto = CreateTransactionDto;

/**
 * Raw values handled by the transaction form. `amount` is a string because
 * users type decimals (and may use a comma as decimal separator).
 */
export interface TransactionFormValues {
  type: TransactionType;
  amount: string;
  walletId: string;
  currency: CurrencyCode;
  categoryId: string;
  concept: string;
  notes: string;
  date: string;
}
