import type { Wallet } from "@/features/wallets/types/wallet.types";

import type {
  ImportExistingData,
  ImportModel,
  ImportResolution,
  ImportWalletDecision,
  ImportedWallet,
} from "../types/import.types";

const CREATE_OR_SKIP: ImportResolution[] = ["create", "skip"];
const REUSE_RENAME_SKIP: ImportResolution[] = ["reuse", "rename", "skip"];

export function buildWalletDecisions(
  model: ImportModel,
  existing: ImportExistingData,
): ImportWalletDecision[] {
  return model.wallets.map((wallet) =>
    buildWalletDecision(wallet, existing.wallets),
  );
}

function buildWalletDecision(
  wallet: ImportedWallet,
  existingWallets: readonly Wallet[],
): ImportWalletDecision {
  const base: ImportWalletDecision = {
    key: wallet.key,
    sourceName: wallet.name,
    name: wallet.name,
    currency: wallet.currency,
    type: wallet.type,
    includeInTotal: wallet.includeInTotal,
    status: "new",
    resolution: "create",
    allowedResolutions: CREATE_OR_SKIP,
    ...(wallet.archivedAt ? { archivedAt: wallet.archivedAt } : {}),
    ...(wallet.balanceCents !== undefined
      ? { balanceCents: wallet.balanceCents }
      : {}),
  };

  const sameId = wallet.id
    ? existingWallets.find((candidate) => candidate.id === wallet.id)
    : undefined;

  if (sameId) {
    const equivalent = hasSameWalletContent(wallet, sameId);
    const compatible = sameId.currency === wallet.currency;

    return {
      ...base,
      status: "same-id",
      existingId: sameId.id,
      existingName: sameId.name,
      existingBalanceCents: sameId.balance,
      resolution: equivalent ? "reuse" : "rename",
      allowedResolutions: compatible ? REUSE_RENAME_SKIP : ["rename", "skip"],
    };
  }

  const sameName = existingWallets.filter(
    (candidate) => candidate.name === wallet.name,
  );

  if (sameName.length > 1) {
    // Duplicate stored names cannot be reused unambiguously: force a rename.
    return {
      ...base,
      status: "same-name",
      resolution: "rename",
      allowedResolutions: ["rename", "skip"],
    };
  }

  if (sameName.length === 1) {
    const stored = sameName[0];
    const compatible = stored.currency === wallet.currency;

    return {
      ...base,
      status: "same-name",
      existingId: stored.id,
      existingName: stored.name,
      existingBalanceCents: stored.balance,
      resolution: compatible ? "reuse" : "rename",
      allowedResolutions: compatible ? REUSE_RENAME_SKIP : ["rename", "skip"],
    };
  }

  return base;
}

function hasSameWalletContent(wallet: ImportedWallet, existing: Wallet): boolean {
  return (
    wallet.name === existing.name &&
    wallet.type === existing.type &&
    wallet.currency === existing.currency &&
    wallet.includeInTotal === existing.includeInTotal &&
    (wallet.archivedAt ?? null) === (existing.archivedAt ?? null)
  );
}
