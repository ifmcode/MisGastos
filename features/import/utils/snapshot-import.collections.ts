import type {
  ImportedCategory,
  ImportedWallet,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import { categoryKeyFor, walletKeyFor } from "./import-values";
import {
  asRecord,
  readBoolean,
  readCategoryType,
  readCurrency,
  readOptionalCents,
  readOptionalString,
  readString,
  readWalletType,
} from "./snapshot-import.values";

export function readWallet(entry: unknown): ImportedWallet {
  const record = asRecord(entry) ?? invalid();
  const name = readString(record.name, "wallet name");
  const id = readOptionalString(record.id);
  const includeInTotal =
    record.includeInTotal == null ? true : readBoolean(record.includeInTotal);
  const archivedAt = readOptionalString(record.archivedAt);
  const balanceCents = readOptionalCents(record.balanceCents);

  return {
    key: walletKeyFor(id, name),
    ...(id ? { id } : {}),
    name,
    type: readWalletType(record.type),
    currency: readCurrency(record.currency),
    includeInTotal,
    ...(archivedAt ? { archivedAt } : {}),
    ...(balanceCents !== undefined ? { balanceCents } : {}),
    inferred: false,
  };
}

export function readCategory(entry: unknown): ImportedCategory {
  const record = asRecord(entry) ?? invalid();
  const name = readString(record.name, "category name");
  const id = readOptionalString(record.id);
  const type = readCategoryType(record.type);

  return {
    key: categoryKeyFor(id, type, name),
    ...(id ? { id } : {}),
    name,
    type,
    inferred: false,
  };
}

export interface WalletIndex {
  byKey: Map<string, ImportedWallet>;
  byId: Map<string, ImportedWallet>;
  byName: Map<string, ImportedWallet[]>;
}

export interface CategoryIndex {
  byKey: Map<string, ImportedCategory>;
  byId: Map<string, ImportedCategory>;
  byNameType: Map<string, ImportedCategory[]>;
}

export function buildWalletIndex(
  wallets: readonly ImportedWallet[],
): WalletIndex {
  const byKey = new Map<string, ImportedWallet>();
  const byId = new Map<string, ImportedWallet>();
  const byName = new Map<string, ImportedWallet[]>();

  for (const wallet of wallets) {
    byKey.set(wallet.key, wallet);
    if (wallet.id) byId.set(wallet.id, wallet);
    byName.set(wallet.name, [...(byName.get(wallet.name) ?? []), wallet]);
  }

  return { byKey, byId, byName };
}

export function buildCategoryIndex(
  categories: readonly ImportedCategory[],
): CategoryIndex {
  const byKey = new Map<string, ImportedCategory>();
  const byId = new Map<string, ImportedCategory>();
  const byNameType = new Map<string, ImportedCategory[]>();

  for (const category of categories) {
    byKey.set(category.key, category);
    if (category.id) byId.set(category.id, category);
    const lookup = `${category.type}\u0000${category.name}`;
    byNameType.set(lookup, [...(byNameType.get(lookup) ?? []), category]);
  }

  return { byKey, byId, byNameType };
}

function invalid(): never {
  throw new ImportError("INVALID_SNAPSHOT");
}
