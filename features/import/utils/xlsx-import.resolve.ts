import type {
  ImportedMovement,
  ImportedTransfer,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import { categoryLookup } from "./xlsx-import.categories";
import type { RawMovement, RawTransfer } from "./xlsx-import.rows";

type WalletLookup = { keyByName: Map<string, string> };
type CategoryLookup = { keyByNameType: Map<string, string> };

export function resolveMovement(
  movement: RawMovement,
  wallets: WalletLookup,
  categories: CategoryLookup,
): ImportedMovement {
  const walletKey = wallets.keyByName.get(movement.walletName);
  if (!walletKey) {
    throw new ImportError("MISSING_WALLET", {
      row: movement.row,
      details: movement.walletName,
    });
  }

  const categoryKey = categories.keyByNameType.get(
    categoryLookup(movement.type, movement.categoryName),
  );
  if (!categoryKey) {
    throw new ImportError("MISSING_CATEGORY", {
      row: movement.row,
      details: movement.categoryName,
    });
  }

  return {
    key: movement.key,
    ...(movement.id ? { id: movement.id } : {}),
    type: movement.type,
    amountCents: movement.amountCents,
    currency: movement.currency,
    date: movement.date,
    walletKey,
    walletName: movement.walletName,
    categoryKey,
    categoryName: movement.categoryName,
    concept: movement.concept,
    ...(movement.notes ? { notes: movement.notes } : {}),
  };
}

export function resolveTransfer(
  transfer: RawTransfer,
  wallets: WalletLookup,
): ImportedTransfer {
  const fromWalletKey = wallets.keyByName.get(transfer.fromWalletName);
  const toWalletKey = wallets.keyByName.get(transfer.toWalletName);

  if (!fromWalletKey) {
    throw new ImportError("MISSING_WALLET", {
      row: transfer.row,
      details: transfer.fromWalletName,
    });
  }
  if (!toWalletKey) {
    throw new ImportError("MISSING_WALLET", {
      row: transfer.row,
      details: transfer.toWalletName,
    });
  }

  return {
    key: transfer.key,
    ...(transfer.id ? { id: transfer.id } : {}),
    amountCents: transfer.amountCents,
    currency: transfer.currency,
    date: transfer.date,
    fromWalletKey,
    fromWalletName: transfer.fromWalletName,
    toWalletKey,
    toWalletName: transfer.toWalletName,
    ...(transfer.notes ? { notes: transfer.notes } : {}),
  };
}
