import type {
  ImportModel,
  ImportRecordDecision,
} from "../types/import.types";
import { readErrorCode } from "../utils/import.errors";
import { centsToAmount } from "../utils/import-values";
import type { ImportWriteState } from "./import-write.state";

export async function writeMovement(
  state: ImportWriteState,
  decision: ImportRecordDecision,
  movement: ImportModel["movements"][number],
): Promise<boolean> {
  const walletId = state.walletIds.get(movement.walletKey);
  const categoryId = state.categoryIds.get(movement.categoryKey);

  if (!walletId || !categoryId) {
    state.result.failed.movements += 1;
    state.result.errors.push({
      kind: "movement",
      key: decision.key,
      code: walletId ? "CATEGORY_NOT_FOUND" : "WALLET_NOT_FOUND",
      walletKey: movement.walletKey,
      categoryKey: movement.categoryKey,
    });
    return false;
  }

  try {
    await state.deps.transactions.createTransaction(state.ownerId, {
      type: movement.type,
      amount: centsToAmount(movement.amountCents),
      currency: movement.currency,
      walletId,
      categoryId,
      concept: movement.concept,
      ...(movement.notes ? { notes: movement.notes } : {}),
      date: movement.date,
      ...(decision.status === "new" && movement.id
        ? { id: movement.id, restoreDeleted: true }
        : {}),
    });
    state.result.written.movements += 1;
    return true;
  } catch (error) {
    state.result.failed.movements += 1;
    state.result.errors.push({
      kind: "movement",
      key: decision.key,
      code: readErrorCode(error),
      walletKey: movement.walletKey,
      categoryKey: movement.categoryKey,
    });
    return false;
  }
}

export async function writeTransfer(
  state: ImportWriteState,
  decision: ImportRecordDecision,
  transfer: ImportModel["transfers"][number],
): Promise<boolean> {
  const fromWalletId = state.walletIds.get(transfer.fromWalletKey);
  const toWalletId = state.walletIds.get(transfer.toWalletKey);

  if (!fromWalletId || !toWalletId) {
    state.result.failed.transfers += 1;
    state.result.errors.push({
      kind: "transfer",
      key: decision.key,
      code: "WALLET_NOT_FOUND",
      walletKey: !fromWalletId
        ? transfer.fromWalletKey
        : transfer.toWalletKey,
    });
    return false;
  }

  try {
    await state.deps.transfers.createTransfer(state.ownerId, {
      fromWalletId,
      toWalletId,
      amount: centsToAmount(transfer.amountCents),
      currency: transfer.currency,
      date: transfer.date,
      ...(transfer.notes ? { notes: transfer.notes } : {}),
      ...(decision.status === "new" && transfer.id
        ? { id: transfer.id, restoreDeleted: true }
        : {}),
    });
    state.result.written.transfers += 1;
    return true;
  } catch (error) {
    state.result.failed.transfers += 1;
    state.result.errors.push({
      kind: "transfer",
      key: decision.key,
      code: readErrorCode(error),
      walletKey: transfer.fromWalletKey,
    });
    return false;
  }
}
