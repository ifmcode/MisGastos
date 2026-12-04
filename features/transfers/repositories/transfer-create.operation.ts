import { collection, doc, runTransaction } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { readClientDocumentId } from "@/shared/utils/client-id";
import { INITIAL_REVISION, nextRevision } from "@/shared/utils/revision";
import {
  writeAppliedMutation,
  type SyncMutationContext,
} from "@/shared/services/sync/firestore-idempotency";
import { Wallet } from "@/features/wallets/types/wallet.types";

import { TransferOperationError } from "../services/transfer.errors";
import { CreateTransferDto, Transfer } from "../types/transfer.types";
import { applyTransferCreation } from "./transfer-create.balances";
import { buildTransfer, toTransferData } from "./transfer-firestore.utils";
import { readTransferReplay } from "./transfer-mutation.replay";
import { TransferMutationResult } from "./transfer.repository";

/**
 * Creates a transfer and moves the balance between both wallets atomically.
 * With a `mutation` context the operation is replay-safe against the
 * `appliedMutations` marker.
 */
export async function createTransferOperation(
  ownerId: string,
  dto: CreateTransferDto,
  mutation?: SyncMutationContext,
): Promise<TransferMutationResult> {
  const now = new Date().toISOString();
  const providedId = readClientDocumentId(dto.id);
  const transferRef = providedId
    ? doc(db, "transfers", providedId)
    : doc(collection(db, "transfers"));

  let replayed = false;
  let replayedTransfer: Transfer | null = null;
  let replayedWallets: Wallet[] = [];
  let updatedWallets: Wallet[] = [];
  let restoredCreatedAt: string | null = null;
  let restoredRevision = INITIAL_REVISION;

  await runTransaction(db, async (firestoreTransaction) => {
    if (mutation) {
      const replay = await readTransferReplay(
        firestoreTransaction,
        transferRef,
        ownerId,
        mutation,
      );
      if (replay.replayed) {
        replayed = true;
        replayedTransfer = replay.transfer;
        replayedWallets = replay.wallets;
        return;
      }
    }

    let restoreData: Record<string, unknown> | null = null;

    if (dto.restoreDeleted && providedId) {
      const existing = await firestoreTransaction.get(transferRef);

      if (existing.exists()) {
        const data = existing.data() as Record<string, unknown>;

        if (data.ownerId !== ownerId || typeof data.deletedAt !== "string") {
          throw new TransferOperationError("TRANSFER_INVALID");
        }

        restoreData = data;
      }
    }

    updatedWallets = await applyTransferCreation({
      firestoreTransaction,
      ownerId,
      dto,
      now,
    });

    if (restoreData) {
      restoredRevision = nextRevision(restoreData);
      restoredCreatedAt =
        typeof restoreData.createdAt === "string" ? restoreData.createdAt : now;
      firestoreTransaction.update(transferRef, {
        ...toTransferData(ownerId, dto, now),
        revision: restoredRevision,
        createdAt: restoredCreatedAt,
        deletedAt: null,
      });
    } else {
      firestoreTransaction.set(transferRef, toTransferData(ownerId, dto, now));
    }

    if (mutation) {
      writeAppliedMutation(firestoreTransaction, {
        ownerId,
        context: mutation,
        entityType: "transfer",
        entityId: transferRef.id,
        revisionAfter: restoredRevision,
        now,
      });
    }
  });

  if (replayed) {
    if (!replayedTransfer) {
      throw new TransferOperationError("TRANSFER_INVALID");
    }

    return { transfer: replayedTransfer, wallets: replayedWallets };
  }

  const created = buildTransfer(
    transferRef.id,
    ownerId,
    dto,
    now,
    now,
    restoredRevision,
  );

  return {
    transfer: restoredCreatedAt
      ? { ...created, createdAt: restoredCreatedAt, updatedAt: now }
      : created,
    wallets: updatedWallets,
  };
}
