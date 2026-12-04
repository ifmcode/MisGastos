import type {
  ImportCategoryDecision,
  ImportModel,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";

export function isWrittenEntity(resolution: string): boolean {
  return resolution === "create" || resolution === "rename";
}

export function isWrittenRecord(resolution: string): boolean {
  return resolution === "create" || resolution === "rename";
}

export interface CreatedRecordKeys {
  movements: Set<string>;
  transfers: Set<string>;
}

/** Records that will actually be written, honouring dependency skips. */
export function collectCreatedRecordKeys(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): CreatedRecordKeys {
  const walletByKey = new Map(wallets.map((wallet) => [wallet.key, wallet]));
  const categoryByKey = new Map(
    categories.map((category) => [category.key, category]),
  );
  const recordByKey = new Map(records.map((record) => [record.key, record]));
  const movements = new Set<string>();
  const transfers = new Set<string>();

  for (const movement of model.movements) {
    const record = recordByKey.get(movement.key);
    if (!record || !isWrittenRecord(record.resolution)) continue;
    if (walletByKey.get(movement.walletKey)?.resolution === "skip") continue;
    if (categoryByKey.get(movement.categoryKey)?.resolution === "skip") continue;
    movements.add(movement.key);
  }

  for (const transfer of model.transfers) {
    const record = recordByKey.get(transfer.key);
    if (!record || !isWrittenRecord(record.resolution)) continue;
    if (walletByKey.get(transfer.fromWalletKey)?.resolution === "skip") continue;
    if (walletByKey.get(transfer.toWalletKey)?.resolution === "skip") continue;
    transfers.add(transfer.key);
  }

  return { movements, transfers };
}
