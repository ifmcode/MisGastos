import type {
  ImportCategoryDecision,
  ImportModel,
  ImportPlanCounts,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";
import { isWrittenEntity, isWrittenRecord } from "./import-preflight.shared";

export function createEmptyCounts(): ImportPlanCounts {
  return {
    walletsCreated: 0,
    walletsReused: 0,
    walletsSkipped: 0,
    categoriesCreated: 0,
    categoriesReused: 0,
    categoriesSkipped: 0,
    movementsCreated: 0,
    movementsReused: 0,
    movementsSkipped: 0,
    transfersCreated: 0,
    transfersReused: 0,
    transfersSkipped: 0,
  };
}

export function cascadeRecordDecisions(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): ImportRecordDecision[] {
  const skippedWallets = new Set(
    wallets
      .filter((wallet) => wallet.resolution === "skip")
      .map((wallet) => wallet.key),
  );
  const skippedCategories = new Set(
    categories
      .filter((category) => category.resolution === "skip")
      .map((category) => category.key),
  );
  const movementWallets = new Map(
    model.movements.map((movement) => [movement.key, movement.walletKey]),
  );
  const movementCategories = new Map(
    model.movements.map((movement) => [movement.key, movement.categoryKey]),
  );
  const transferSides = new Map(
    model.transfers.map((transfer) => [
      transfer.key,
      [transfer.fromWalletKey, transfer.toWalletKey],
    ]),
  );

  return records.map((record) => {
    if (record.kind === "movement") {
      const walletKey = movementWallets.get(record.key);
      const categoryKey = movementCategories.get(record.key);
      const skipped =
        (walletKey !== undefined && skippedWallets.has(walletKey)) ||
        (categoryKey !== undefined && skippedCategories.has(categoryKey));

      return skipped ? { ...record, resolution: "skip" } : record;
    }

    const sides = transferSides.get(record.key) ?? [];
    const skipped = sides.some((key) => skippedWallets.has(key));

    return skipped ? { ...record, resolution: "skip" } : record;
  });
}

export function computeCounts(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): ImportPlanCounts {
  const counts = createEmptyCounts();
  const walletByKey = new Map(wallets.map((wallet) => [wallet.key, wallet]));
  const categoryByKey = new Map(
    categories.map((category) => [category.key, category]),
  );

  for (const wallet of wallets) {
    if (isWrittenEntity(wallet.resolution)) counts.walletsCreated += 1;
    else if (wallet.resolution === "reuse") counts.walletsReused += 1;
    else counts.walletsSkipped += 1;
  }

  for (const category of categories) {
    if (isWrittenEntity(category.resolution)) counts.categoriesCreated += 1;
    else if (category.resolution === "reuse") counts.categoriesReused += 1;
    else counts.categoriesSkipped += 1;
  }

  const movements = new Map(
    model.movements.map((movement) => [movement.key, movement]),
  );
  const transfers = new Map(
    model.transfers.map((transfer) => [transfer.key, transfer]),
  );

  for (const record of records) {
    const movement = movements.get(record.key);
    const transfer = transfers.get(record.key);
    const dependencySkipped = movement
      ? walletByKey.get(movement.walletKey)?.resolution === "skip" ||
        categoryByKey.get(movement.categoryKey)?.resolution === "skip"
      : transfer
        ? walletByKey.get(transfer.fromWalletKey)?.resolution === "skip" ||
          walletByKey.get(transfer.toWalletKey)?.resolution === "skip"
        : true;

    if (movement) {
      const counter = countRecord(record.resolution, dependencySkipped);
      if (counter === "created") counts.movementsCreated += 1;
      else if (counter === "reused") counts.movementsReused += 1;
      else counts.movementsSkipped += 1;
    } else if (transfer) {
      const counter = countRecord(record.resolution, dependencySkipped);
      if (counter === "created") counts.transfersCreated += 1;
      else if (counter === "reused") counts.transfersReused += 1;
      else counts.transfersSkipped += 1;
    }
  }

  return counts;
}

function countRecord(
  resolution: string,
  dependencySkipped: boolean,
): "created" | "reused" | "skipped" {
  if (dependencySkipped || resolution === "skip") return "skipped";
  return isWrittenRecord(resolution) ? "created" : "reused";
}
