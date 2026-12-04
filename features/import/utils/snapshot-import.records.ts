import type {
  ImportedMovement,
  ImportedTransfer,
} from "../types/import.types";
import type { CategoryIndex, WalletIndex } from "./snapshot-import.collections";
import { resolveCategory, resolveWallet } from "./snapshot-import.references";
import {
  asRecord,
  readCents,
  readCurrency,
  readOptionalString,
  readString,
  readTransactionType,
  throwInvalidSnapshot,
} from "./snapshot-import.values";

export function readMovement(
  entry: unknown,
  index: number,
  wallets: WalletIndex,
  categories: CategoryIndex,
): ImportedMovement {
  const record = asRecord(entry) ?? throwInvalidSnapshot();
  const wallet = resolveWallet(record, wallets);
  const type = readTransactionType(record.type);
  const category = resolveCategory(record, categories, type);
  const id = readOptionalString(record.id);
  const notes = readOptionalString(record.notes);

  return {
    key: id ? `id:${id}` : `row:snapshot:movement:${index}`,
    ...(id ? { id } : {}),
    type,
    amountCents: readCents(record.amountCents),
    currency: readCurrency(record.currency),
    date: readString(record.date, "movement date"),
    walletKey: wallet.key,
    walletName: wallet.name,
    categoryKey: category.key,
    categoryName: category.name,
    concept: readString(record.concept, "movement concept"),
    ...(notes ? { notes } : {}),
  };
}

export function readTransfer(
  entry: unknown,
  index: number,
  wallets: WalletIndex,
): ImportedTransfer {
  const record = asRecord(entry) ?? throwInvalidSnapshot();
  const from = resolveWallet(record, wallets, {
    key: "fromWalletKey",
    id: "fromWalletId",
    name: "fromWalletName",
  });
  const to = resolveWallet(record, wallets, {
    key: "toWalletKey",
    id: "toWalletId",
    name: "toWalletName",
  });
  const id = readOptionalString(record.id);
  const notes = readOptionalString(record.notes);

  return {
    key: id ? `id:${id}` : `row:snapshot:transfer:${index}`,
    ...(id ? { id } : {}),
    amountCents: readCents(record.amountCents),
    currency: readCurrency(record.currency),
    date: readString(record.date, "transfer date"),
    fromWalletKey: from.key,
    fromWalletName: from.name,
    toWalletKey: to.key,
    toWalletName: to.name,
    ...(notes ? { notes } : {}),
  };
}
