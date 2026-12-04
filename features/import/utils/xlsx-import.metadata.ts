import type { ImportedCategory, ImportedWallet } from "../types/import.types";
import type { SheetRow } from "./xlsx-import.workbook";
import { ImportError } from "./import.errors";
import {
  categoryKeyFor,
  parseBalanceCents,
  readBooleanCell,
  readCategoryType,
  readCurrencyCode,
  readTextCell,
  readWalletType,
  walletKeyFor,
} from "./import-values";

export function parseWalletSheet(rows: readonly SheetRow[]): ImportedWallet[] {
  return rows.map(({ cells, row }) => {
    const name = readTextCell(cells[0]);
    if (name.length === 0) {
      throw new ImportError("INVALID_ROW", { row, details: "wallet name" });
    }

    const currency = readCurrencyCode(cells[2]);
    if (!currency) throw new ImportError("INVALID_CURRENCY", { row });

    const includeInTotal = readBooleanCell(cells[3]);
    const includeText = readTextCell(cells[3]);
    if (includeText !== "" && includeInTotal === null) {
      throw new ImportError("INVALID_ROW", { row, details: "includeInTotal" });
    }

    const balanceText = readTextCell(cells[4]);
    const balanceCents =
      balanceText === "" ? undefined : parseBalanceCents(cells[4]);
    if (balanceText !== "" && balanceCents === null) {
      throw new ImportError("INVALID_MONEY", { row });
    }

    const id = readTextCell(cells[6]) || undefined;
    const archivedAt = readTextCell(cells[5]) || undefined;

    const typeText = readTextCell(cells[1]);
    const type = readWalletType(cells[1]);
    if (typeText !== "" && !type) {
      throw new ImportError("INVALID_ROW", { row, details: "wallet type" });
    }

    return {
      key: walletKeyFor(id, name),
      ...(id ? { id } : {}),
      name,
      type: type ?? "other",
      currency,
      includeInTotal: includeInTotal ?? true,
      ...(archivedAt ? { archivedAt } : {}),
      ...(balanceCents !== undefined && balanceCents !== null
        ? { balanceCents }
        : {}),
      inferred: false,
    } satisfies ImportedWallet;
  });
}

export function parseCategorySheet(
  rows: readonly SheetRow[],
): ImportedCategory[] {
  return rows.map(({ cells, row }) => {
    const name = readTextCell(cells[0]);
    const type = readCategoryType(cells[1]);

    if (name.length === 0 || !type) {
      throw new ImportError("INVALID_ROW", { row, details: "category" });
    }

    const id = readTextCell(cells[2]) || undefined;

    return {
      key: categoryKeyFor(id, type, name),
      ...(id ? { id } : {}),
      name,
      type,
      inferred: false,
    } satisfies ImportedCategory;
  });
}
