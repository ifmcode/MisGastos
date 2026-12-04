import type { CurrencyCode } from "@/shared/constants/currencies";

import type {
  ImportWarning,
  ImportedCategory,
  ImportedWallet,
} from "../types/import.types";
import { ImportError } from "./import.errors";
import { walletKeyFor } from "./import-values";

export interface WalletReference {
  name: string;
  currency: CurrencyCode;
  row: number;
}

export interface WalletCollection {
  wallets: ImportedWallet[];
  keyByName: Map<string, string>;
  warnings: ImportWarning[];
}

export function buildWalletCollection(
  explicit: readonly ImportedWallet[],
  references: readonly WalletReference[],
): WalletCollection {
  const wallets = explicit.map((wallet) => ({ ...wallet }));
  const byName = groupWalletsByName(wallets);
  const warnings: ImportWarning[] = [];

  for (const reference of references) {
    if (reference.name.length === 0) {
      throw new ImportError("INVALID_ROW", { row: reference.row });
    }

    const matches = byName.get(reference.name);

    if (matches && matches.length > 1) {
      throw new ImportError("AMBIGUOUS_WALLET", {
        row: reference.row,
        details: reference.name,
      });
    }

    const existing = matches?.[0];

    if (existing) {
      if (existing.currency !== reference.currency) {
        warnings.push({
          code: "WALLET_CURRENCY_CONFLICT",
          row: reference.row,
          value: `${reference.name}: ${existing.currency}/${reference.currency}`,
        });
      }
      continue;
    }

    const inferred: ImportedWallet = {
      key: walletKeyFor(undefined, reference.name),
      name: reference.name,
      type: "other",
      currency: reference.currency,
      includeInTotal: true,
      inferred: true,
    };

    wallets.push(inferred);
    byName.set(reference.name, [inferred]);
  }

  const keyByName = new Map<string, string>();
  for (const [name, matches] of byName) {
    if (matches.length === 1) keyByName.set(name, matches[0].key);
  }

  return { wallets, keyByName, warnings };
}

function groupWalletsByName(
  wallets: readonly ImportedWallet[],
): Map<string, ImportedWallet[]> {
  const byName = new Map<string, ImportedWallet[]>();

  for (const wallet of wallets) {
    const matches = byName.get(wallet.name) ?? [];
    matches.push(wallet);
    byName.set(wallet.name, matches);
  }

  return byName;
}
