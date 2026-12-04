import type {
  ImportedCategory,
  ImportedWallet,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import type { CategoryIndex, WalletIndex } from "./snapshot-import.collections";
import { readOptionalString, readString, type RecordValue } from "./snapshot-import.values";

interface WalletFields {
  key: string;
  id: string;
  name: string;
}

export function resolveWallet(
  record: RecordValue,
  wallets: WalletIndex,
  fields: WalletFields = { key: "walletKey", id: "walletId", name: "walletName" },
): ImportedWallet {
  const explicitKey = readOptionalString(record[fields.key]);
  if (explicitKey) {
    const wallet = wallets.byKey.get(explicitKey);
    if (!wallet) throw new ImportError("MISSING_WALLET", { details: explicitKey });
    return wallet;
  }

  const id = readOptionalString(record[fields.id]);
  if (id) {
    const wallet = wallets.byId.get(id);
    if (!wallet) throw new ImportError("MISSING_WALLET", { details: id });
    return wallet;
  }

  const name = readString(record[fields.name], "wallet name");
  const matches = wallets.byName.get(name);

  if (!matches || matches.length === 0) {
    throw new ImportError("MISSING_WALLET", { details: name });
  }
  if (matches.length > 1) {
    throw new ImportError("AMBIGUOUS_WALLET", { details: name });
  }

  return matches[0];
}

export function resolveCategory(
  record: RecordValue,
  categories: CategoryIndex,
  type: ImportedCategory["type"],
): ImportedCategory {
  const explicitKey = readOptionalString(record.categoryKey);
  if (explicitKey) {
    const category = categories.byKey.get(explicitKey);
    if (!category) {
      throw new ImportError("MISSING_CATEGORY", { details: explicitKey });
    }
    return category;
  }

  const id = readOptionalString(record.categoryId);
  if (id) {
    const category = categories.byId.get(id);
    if (!category) throw new ImportError("MISSING_CATEGORY", { details: id });
    return category;
  }

  const name = readString(record.categoryName, "category name");
  const matches = categories.byNameType.get(`${type}\u0000${name}`);

  if (!matches || matches.length === 0) {
    throw new ImportError("MISSING_CATEGORY", { details: name });
  }
  if (matches.length > 1) {
    throw new ImportError("AMBIGUOUS_CATEGORY", { details: name });
  }

  return matches[0];
}
