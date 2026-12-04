import { CurrencyCode } from "@/shared/constants/currencies";
import { BaseEntity } from "@/shared/types/common.types";

export interface Transfer extends BaseEntity {
  fromWalletId: string;
  toWalletId: string;
  /** Display names kept when either wallet was permanently deleted. */
  fromWalletName?: string;
  toWalletName?: string;
  amount: number;
  currency: CurrencyCode;
  /** Calendar date stored as YYYY-MM-DD to avoid timezone shifts. */
  date: string;
  notes?: string;
  ownerId: string;
  /** Optimistic-concurrency counter: creates write 0, updates add one. */
  revision: number;
  /** Soft-delete marker. Deleted transfers are kept for audit purposes. */
  deletedAt?: string;
}

export interface CreateTransferDto {
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  currency: CurrencyCode;
  date: string;
  notes?: string;
  /** Client-generated id so an offline create can be referenced before sync. */
  id?: string;
  /**
   * Import-only: when the provided id belongs to a soft-deleted document, the
   * operation restores it instead of failing the Firestore revision rules.
   */
  restoreDeleted?: boolean;
}

export type UpdateTransferDto = CreateTransferDto;

/**
 * Raw values handled by the transfer form. `amount` is a string because users
 * type decimals (and may use a comma as decimal separator).
 */
export interface TransferFormValues {
  fromWalletId: string;
  toWalletId: string;
  amount: string;
  currency: CurrencyCode;
  date: string;
  notes: string;
}
