import { DEFAULT_WALLET_FORM_VALUES } from "@/features/wallets/utils/wallet-options";
import type {
  ImportModel,
  ImportWalletDecision,
  ImportWriteChunk,
} from "../types/import.types";
import { IMPORT_WRITE_CHUNK_SIZE } from "../constants/import-layout";
import { readErrorCode } from "../utils/import.errors";
import { centsToAmount } from "../utils/import-values";
import type { ImportWriteState } from "./import-write.state";

export async function writeWallets(
  state: ImportWriteState,
  model: ImportModel,
  decisions: readonly ImportWalletDecision[],
): Promise<void> {
  const attempted = decisions.filter(
    (decision) =>
      decision.resolution === "create" || decision.resolution === "rename",
  );
  const walletById = new Map(model.wallets.map((wallet) => [wallet.key, wallet]));

  for (const decision of decisions) {
    if (decision.resolution === "reuse") reuseWallet(state, decision);
  }

  for (let index = 0; index < attempted.length; index += IMPORT_WRITE_CHUNK_SIZE) {
    const group = attempted.slice(index, index + IMPORT_WRITE_CHUNK_SIZE);
    const chunk: ImportWriteChunk = {
      kind: "wallet",
      index: index / IMPORT_WRITE_CHUNK_SIZE,
      attempted: group.length,
      written: 0,
      failed: 0,
    };

    for (const decision of group) {
      const source = walletById.get(decision.key);
      const walletId = await createWallet(state, decision, source?.id);
      if (walletId) chunk.written += 1;
      else chunk.failed += 1;
    }

    state.result.chunks.push(chunk);
  }
}

function reuseWallet(state: ImportWriteState, decision: ImportWalletDecision): void {
  if (decision.existingId) {
    state.walletIds.set(decision.key, decision.existingId);
    return;
  }

  state.failedWallets.add(decision.key);
  state.result.failed.wallets += 1;
  state.result.errors.push({
    kind: "wallet",
    key: decision.key,
    code: "WALLET_NOT_FOUND",
  });
}

async function createWallet(
  state: ImportWriteState,
  decision: ImportWalletDecision,
  sourceId: string | undefined,
): Promise<string | null> {
  try {
    const created = await state.deps.wallets.createWallet(state.ownerId, {
      name: decision.name.trim(),
      currency: decision.currency,
      icon: DEFAULT_WALLET_FORM_VALUES.icon,
      color: DEFAULT_WALLET_FORM_VALUES.color,
      initialBalance: centsToAmount(decision.openingBalanceCents ?? 0),
      type: decision.type,
      includeInTotal: decision.includeInTotal,
      // Keep the imported id only when it is a fresh document.
      ...(decision.status === "new" && sourceId ? { id: sourceId } : {}),
    });

    state.walletIds.set(decision.key, created.id);
    state.result.written.wallets += 1;

    if (decision.archivedAt) {
      await archiveWallet(state, decision, created.id);
    }

    return created.id;
  } catch (error) {
    state.failedWallets.add(decision.key);
    state.result.failed.wallets += 1;
    state.result.errors.push({
      kind: "wallet",
      key: decision.key,
      code: readErrorCode(error),
    });
    return null;
  }
}

async function archiveWallet(
  state: ImportWriteState,
  decision: ImportWalletDecision,
  walletId: string,
): Promise<void> {
  try {
    await state.deps.wallets.setWalletArchived(
      state.ownerId,
      walletId,
      decision.archivedAt ?? null,
    );
  } catch (error) {
    state.result.errors.push({
      kind: "wallet",
      key: decision.key,
      code: readErrorCode(error, "ARCHIVE_FAILED"),
    });
  }
}
