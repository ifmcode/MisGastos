import type { Category } from "@/features/categories/types/category.types";
import type { Transaction } from "@/features/transactions/types/transaction.types";
import type { Transfer } from "@/features/transfers/types/transfer.types";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import type {
  ExportRange,
  ExportRequest,
  ExportSettings,
  ExportSnapshot,
} from "@/features/export/types/export.types";

const OWNER_ID = "owner-1";
const CREATED_AT = "2026-11-01T00:00:00.000Z";

export function makeSettings(
  overrides: Partial<ExportSettings> = {},
): ExportSettings {
  return {
    preferredCurrency: "EUR",
    language: "es",
    theme: "system",
    includeInTotalDefault: true,
    appVersion: "1.0.0",
    exportedAt: "2026-12-02T13:51:54Z",
    ...overrides,
  };
}

export function makeWallet(overrides: Partial<Wallet> = {}): Wallet {
  return {
    id: "w-1",
    name: "Cartera principal",
    currency: "EUR",
    icon: "wallet",
    color: "#123456",
    initialBalance: 0,
    balance: 0,
    type: "bank",
    includeInTotal: true,
    ownerId: OWNER_ID,
    revision: 0,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: "c-1",
    name: "Alimentación",
    icon: "cart",
    color: "#00aa00",
    type: "expense",
    ownerId: OWNER_ID,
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
    amount: 10,
    currency: "EUR",
    walletId: "w-1",
    categoryId: "c-1",
    concept: "Compra",
    date: "2026-11-10",
    ownerId: OWNER_ID,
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
    amount: 20,
    currency: "EUR",
    date: "2026-11-10",
    ownerId: OWNER_ID,
    revision: 0,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  };
}

/**
 * Synthetic mirror of
 * `docs/project/reference/my-finance/fixtures/misgastos-export-sample.xlsx`.
 * Dates are inline instead of read from the file: 4 gastos, 2 ingresos,
 * 3 transferencias, 2 carteras (one archived) and 2 categorías.
 */
export const sampleWallets: Wallet[] = [
  makeWallet({
    id: "w-1",
    name: "Cartera principal",
    type: "bank",
    includeInTotal: true,
    balance: 523.4,
  }),
  makeWallet({
    id: "w-2",
    name: "Ahorros",
    type: "cash",
    includeInTotal: false,
    balance: 250,
    archivedAt: "2026-11-15T00:00:00Z",
  }),
];

export const sampleCategories: Category[] = [
  makeCategory({ id: "c-1", name: "Alimentación", type: "expense" }),
  makeCategory({ id: "c-2", name: "Salario", type: "income" }),
];

export const sampleExpenses: Transaction[] = [
  makeTransaction({
    id: "exp-001",
    date: "2026-11-30",
    amount: 12.5,
    concept: "Compra semanal",
    notes: 'Pago "especial"',
  }),
  makeTransaction({
    id: "exp-002",
    date: "2026-11-29T12:00:00",
    amount: 25,
    currency: "USD",
    walletId: "w-2",
    concept: "Cena",
    notes: "Acentos: ñ, á, €\nsegunda línea",
  }),
  makeTransaction({
    id: "exp-003",
    date: "2026-11-28",
    amount: 3.2,
    concept: "Taxi",
  }),
  makeTransaction({
    id: "exp-004",
    date: "2026-11-27",
    amount: 40,
    concept: "Alquiler",
  }),
];

export const sampleIncomes: Transaction[] = [
  makeTransaction({
    id: "inc-001",
    type: "income",
    date: "2026-11-01",
    amount: 2100,
    categoryId: "c-2",
    concept: "Nómina noviembre",
  }),
  makeTransaction({
    id: "inc-002",
    type: "income",
    date: "2026-11-02",
    amount: 50,
    walletId: "w-2",
    categoryId: "c-2",
    concept: "Regalo cumpleaños",
  }),
];

export const sampleTransfers: Transfer[] = [
  makeTransfer({
    id: "tr-001",
    date: "2026-11-28",
    amount: 100,
    notes: "Ahorro mensual",
  }),
  makeTransfer({
    id: "tr-002",
    date: "2026-11-24",
    fromWalletId: "w-2",
    toWalletId: "w-1",
    amount: 25,
    notes: "Cambio de divisa",
  }),
  makeTransfer({
    id: "tr-003",
    date: "2026-11-14",
    amount: 10,
    notes: 'Comillas "dobles"\nNota de la transferencia',
  }),
];

export const SAMPLE_RANGE: ExportRange = {
  from: "2026-11-01",
  to: "2026-11-30",
};

export const SAMPLE_REQUEST: ExportRequest = {
  scope: { kind: "all" },
  range: SAMPLE_RANGE,
};

export function makeSampleSnapshot(
  overrides: Partial<ExportSnapshot> = {},
): ExportSnapshot {
  return {
    wallets: sampleWallets,
    transactions: [...sampleExpenses, ...sampleIncomes],
    transfers: sampleTransfers,
    categories: sampleCategories,
    settings: makeSettings(),
    fallbackCategoryLabel: "Sin categoría",
    accountName: "Ana García",
    ...overrides,
  };
}
