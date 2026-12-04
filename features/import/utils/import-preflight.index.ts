import type { ImportExistingData } from "../types/import.types";
import {
  existingMovementFingerprint,
  existingTransferFingerprint,
} from "./import-fingerprint";

export interface ExistingRecordIndex {
  transactionById: Map<string, string>;
  transferById: Map<string, string>;
  transactionByFingerprint: Map<string, string>;
  transferByFingerprint: Map<string, string>;
}

export function buildExistingRecordIndex(
  existing: ImportExistingData,
): ExistingRecordIndex {
  const transactionById = new Map<string, string>();
  const transactionByFingerprint = new Map<string, string>();
  const transferById = new Map<string, string>();
  const transferByFingerprint = new Map<string, string>();

  for (const transaction of existing.transactions) {
    const fingerprint = existingMovementFingerprint(
      transaction,
      existing.wallets,
      existing.categories,
    );
    transactionById.set(transaction.id, fingerprint);
    if (!transactionByFingerprint.has(fingerprint)) {
      transactionByFingerprint.set(fingerprint, transaction.id);
    }
  }

  for (const transfer of existing.transfers) {
    const fingerprint = existingTransferFingerprint(transfer, existing.wallets);
    transferById.set(transfer.id, fingerprint);
    if (!transferByFingerprint.has(fingerprint)) {
      transferByFingerprint.set(fingerprint, transfer.id);
    }
  }

  return {
    transactionById,
    transferById,
    transactionByFingerprint,
    transferByFingerprint,
  };
}
