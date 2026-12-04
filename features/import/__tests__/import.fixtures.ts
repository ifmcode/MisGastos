/// <reference types="node" />
import * as fs from "fs";
import * as path from "path";
import * as XLSX from "xlsx";

import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import type {
  ImportExistingData,
  ImportModel,
  ImportedCategory,
  ImportedMovement,
  ImportedTransfer,
  ImportedWallet,
} from "@/features/import/types/import.types";

const FIXTURES = path.join(
  process.cwd(),
  "docs/project/reference/my-finance/fixtures",
);

export function readFixtureBase64(name: string): string {
  return fs.readFileSync(path.join(FIXTURES, name)).toString("base64");
}

export function mutateFixture(
  name: string,
  mutate: (workbook: XLSX.WorkBook) => void,
): string {
  const workbook = XLSX.readFile(path.join(FIXTURES, name));
  mutate(workbook);
  return XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
}

export function setCell(
  workbook: XLSX.WorkBook,
  sheetName: string,
  address: string,
  value: string | number,
): void {
  workbook.Sheets[sheetName][address] = { t: typeof value === "number" ? "n" : "s", v: value };
}

export function removeSheet(workbook: XLSX.WorkBook, sheetName: string): void {
  const index = workbook.SheetNames.indexOf(sheetName);
  if (index >= 0) workbook.SheetNames.splice(index, 1);
  delete workbook.Sheets[sheetName];
}

export function makeImportedWallet(
  overrides: Partial<ImportedWallet> = {},
): ImportedWallet {
  const name = overrides.name ?? "Efectivo";
  const id = overrides.id;

  return {
    key: overrides.key ?? (id ? `id:${id}` : `name:${name}`),
    name,
    type: "cash",
    currency: "EUR",
    includeInTotal: true,
    inferred: false,
    ...overrides,
  };
}

export function makeImportedCategory(
  overrides: Partial<ImportedCategory> = {},
): ImportedCategory {
  const name = overrides.name ?? "Comida";
  const type = overrides.type ?? "expense";
  const id = overrides.id;

  return {
    key: overrides.key ?? (id ? `id:${id}` : `name:${type}:${name}`),
    name,
    type,
    inferred: false,
    ...overrides,
  };
}

export function makeImportedMovement(
  wallets: readonly ImportedWallet[],
  categories: readonly ImportedCategory[],
  overrides: Partial<ImportedMovement> = {},
): ImportedMovement {
  const wallet = wallets[0];
  const category = categories[0];

  return {
    key: overrides.key ?? "row:Gastos:3",
    type: "expense",
    amountCents: 1250,
    currency: wallet.currency,
    date: "2026-11-10",
    walletKey: wallet.key,
    walletName: wallet.name,
    categoryKey: category.key,
    categoryName: category.name,
    concept: "Compra",
    ...overrides,
  };
}

export function makeImportedTransfer(
  wallets: readonly ImportedWallet[],
  overrides: Partial<ImportedTransfer> = {},
): ImportedTransfer {
  return {
    key: overrides.key ?? "row:Transferencias:3",
    amountCents: 1000,
    currency: wallets[0].currency,
    date: "2026-11-10",
    fromWalletKey: wallets[0].key,
    fromWalletName: wallets[0].name,
    toWalletKey: wallets[1].key,
    toWalletName: wallets[1].name,
    ...overrides,
  };
}

export function makeModel(overrides: Partial<ImportModel> = {}): ImportModel {
  const wallets = overrides.wallets ?? [makeImportedWallet()];
  const categories = overrides.categories ?? [makeImportedCategory()];
  const movements =
    overrides.movements ?? [makeImportedMovement(wallets, categories)];
  const transfers =
    overrides.transfers ??
    (wallets.length > 1 ? [makeImportedTransfer(wallets)] : []);

  return {
    source: "misgastos-xlsx",
    formatVersion: 1,
    wallets,
    categories,
    movements,
    transfers,
    settings: null,
    warnings: [],
    ...overrides,
  };
}

const CREATED_AT = "2026-11-01T00:00:00.000Z";

export function makeWallet(overrides: Partial<Wallet> = {}): Wallet {
  return {
    id: "w-1",
    name: "Efectivo",
    currency: "EUR",
    icon: "wallet",
    color: "#0A7EA4",
    initialBalance: 0,
    balance: 0,
    type: "cash",
    includeInTotal: true,
    ownerId: "owner-1",
    revision: 0,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: "c-1",
    name: "Comida",
    icon: "fast-food-outline",
    color: "#EF6C00",
    type: "expense",
    ownerId: "owner-1",
    revision: 0,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

export function makeTransaction(
  overrides: Partial<Transaction> = {},
): Transaction {
  return {
    id: "t-1",
    type: "expense",
    amount: 12.5,
    currency: "EUR",
    walletId: "w-1",
    categoryId: "c-1",
    concept: "Compra",
    date: "2026-11-10",
    ownerId: "owner-1",
    revision: 0,
    deletedAt: null,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

export function makeTransfer(overrides: Partial<Transfer> = {}): Transfer {
  return {
    id: "tr-1",
    fromWalletId: "w-1",
    toWalletId: "w-2",
    amount: 10,
    currency: "EUR",
    date: "2026-11-10",
    ownerId: "owner-1",
    revision: 0,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

export function makeExisting(
  overrides: Partial<ImportExistingData> = {},
): ImportExistingData {
  return {
    wallets: [],
    categories: [],
    transactions: [],
    transfers: [],
    ...overrides,
  };
}
