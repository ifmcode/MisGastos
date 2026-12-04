import { jest } from "@jest/globals";

import type { CreateCategoryDto } from "@/features/categories/types/category.types";
import type { CreateTransactionDto } from "@/features/transactions/types/transaction.types";
import type { CreateTransferDto } from "@/features/transfers/types/transfer.types";
import type { CreateWalletDto, Wallet } from "@/features/wallets/types/wallet.types";
import type {
  ImportWriteDependencies,
  ImportedSettings,
} from "@/features/import/types/import.types";
import {
  makeCategory,
  makeTransaction,
  makeTransfer,
  makeWallet,
} from "@/features/import/__tests__/import.fixtures";

export interface FakeWriteOptions {
  failWalletNames?: readonly string[];
  failCategoryNames?: readonly string[];
  failMovementConcepts?: readonly string[];
  failTransferNotes?: readonly string[];
  failArchive?: boolean;
  failProfile?: boolean;
  missingProfile?: boolean;
  failLanguage?: boolean;
  failTheme?: boolean;
}

export function createFakeDependencies(options: FakeWriteOptions = {}) {
  const walletStore = new Map<string, Wallet>();
  const categoryStore = new Map<string, ReturnType<typeof makeCategory>>();
  const transactionStore = new Map<string, ReturnType<typeof makeTransaction>>();
  const transferStore = new Map<string, ReturnType<typeof makeTransfer>>();
  const failures = {
    wallets: new Set(options.failWalletNames ?? []),
    categories: new Set(options.failCategoryNames ?? []),
    movements: new Set(options.failMovementConcepts ?? []),
    transfers: new Set(options.failTransferNotes ?? []),
  };
  let walletSequence = 0;
  let categorySequence = 0;

  const wallets = {
    getWallets: jest.fn(async (_ownerId: string) => [...walletStore.values()]),
    getWallet: jest.fn(async (_ownerId: string, walletId: string) =>
      walletStore.get(walletId) ?? null,
    ),
    createWallet: jest.fn(async (ownerId: string, dto: CreateWalletDto) => {
      if (failures.wallets.has(dto.name)) throw codedError("WALLET_WRITE_FAILED");
      walletSequence += 1;
      const wallet = makeWallet({
        id: dto.id ?? `new-w-${walletSequence}`,
        name: dto.name,
        currency: dto.currency,
        icon: dto.icon,
        color: dto.color,
        initialBalance: dto.initialBalance,
        balance: dto.initialBalance,
        type: dto.type,
        includeInTotal: dto.includeInTotal,
        ownerId,
      });
      walletStore.set(wallet.id, wallet);
      return wallet;
    }),
    seedDefaultWallet: jest.fn(async () => ({ status: "already-seeded" as const })),
    updateWallet: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    setWalletArchived: jest.fn(
      async (_ownerId: string, walletId: string, archivedAt: string | null) => {
        if (options.failArchive) throw codedError("ARCHIVE_FAILED");
        const wallet = walletStore.get(walletId);
        if (!wallet) throw codedError("WALLET_NOT_FOUND");
        const updated = { ...wallet, archivedAt: archivedAt ?? undefined };
        walletStore.set(walletId, updated);
        return updated;
      },
    ),
    getWalletUsage: jest.fn(async () => ({
      transactionCount: 0,
      transferCount: 0,
      hasMovements: false,
    })),
    deleteWallet: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    updateWalletOrders: jest.fn(async () => undefined),
  };

  const categories = {
    getCategories: jest.fn(async (_ownerId: string) => [...categoryStore.values()]),
    getCategory: jest.fn(async (_ownerId: string, id: string) =>
      categoryStore.get(id) ?? null,
    ),
    createCategory: jest.fn(async (ownerId: string, dto: CreateCategoryDto) => {
      if (failures.categories.has(dto.name)) {
        throw codedError("CATEGORY_WRITE_FAILED");
      }
      categorySequence += 1;
      const category = makeCategory({
        id: dto.id ?? `new-c-${categorySequence}`,
        name: dto.name,
        icon: dto.icon,
        color: dto.color,
        type: dto.type,
        ownerId,
      });
      categoryStore.set(category.id, category);
      return category;
    }),
    ensureCategory: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    updateCategory: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    updateCategoryOrders: jest.fn(async () => undefined),
    deleteCategory: jest.fn(async () => undefined),
    seedDefaultCategories: jest.fn(async () => []),
    countTransactionsUsingCategory: jest.fn(async () => 0),
  };

  const transactions = {
    getTransactions: jest.fn(async (_ownerId: string) => [
      ...transactionStore.values(),
    ]),
    createTransaction: jest.fn(
      async (ownerId: string, dto: CreateTransactionDto) => {
        if (failures.movements.has(dto.concept)) {
          throw codedError("TRANSACTION_WRITE_FAILED");
        }
        const transaction = makeTransaction({
          id: dto.id ?? `new-t-${transactionStore.size + 1}`,
          type: dto.type,
          amount: dto.amount,
          currency: dto.currency,
          walletId: dto.walletId,
          walletName: walletStore.get(dto.walletId)?.name,
          categoryId: dto.categoryId,
          concept: dto.concept,
          notes: dto.notes,
          date: dto.date,
          ownerId,
        });
        transactionStore.set(transaction.id, transaction);
        return { transaction, wallets: [] } as never;
      },
    ),
    updateTransaction: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    deleteTransaction: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
  };

  const transfers = {
    getTransfers: jest.fn(async (_ownerId: string) => [
      ...transferStore.values(),
    ]),
    getTransfer: jest.fn(async () => null),
    createTransfer: jest.fn(async (ownerId: string, dto: CreateTransferDto) => {
      if (dto.notes && failures.transfers.has(dto.notes)) {
        throw codedError("TRANSFER_WRITE_FAILED");
      }
      const transfer = makeTransfer({
        id: dto.id ?? `new-tr-${transferStore.size + 1}`,
        fromWalletId: dto.fromWalletId,
        toWalletId: dto.toWalletId,
        fromWalletName: walletStore.get(dto.fromWalletId)?.name,
        toWalletName: walletStore.get(dto.toWalletId)?.name,
        amount: dto.amount,
        currency: dto.currency,
        date: dto.date,
        notes: dto.notes,
        ownerId,
      });
      transferStore.set(transfer.id, transfer);
      return { transfer, wallets: [] } as never;
    }),
    updateTransfer: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
    deleteTransfer: jest.fn(async () => {
      throw codedError("UNUSED");
    }),
  };

  const profile = {
    getProfile: jest.fn(async (uid: string) => {
      if (options.missingProfile) return null;
      if (options.failProfile) throw codedError("PROFILE_READ_FAILED");
      return {
        id: uid,
        uid,
        email: "ana@example.com",
        displayName: "Ana",
        preferredCurrency: "EUR" as const,
        registerSharedExpensesInWallet: false,
      };
    }),
    saveProfile: jest.fn(async (input: unknown) => input as never),
  };

  const saveLanguage = jest.fn(async (_language: string) => {
    if (options.failLanguage) throw codedError("LANGUAGE_FAILED");
  });
  const saveTheme = jest.fn(async (_theme: string) => {
    if (options.failTheme) throw codedError("THEME_FAILED");
  });

  const deps = {
    wallets,
    categories,
    transactions,
    transfers,
    profile,
    preferences: { saveLanguage, saveTheme },
  } as unknown as ImportWriteDependencies;

  return {
    deps,
    wallets,
    categories,
    transactions,
    transfers,
    profile,
    saveLanguage,
    saveTheme,
  };
}

export function failedSettings(): ImportedSettings {
  return { formatVersion: 1, preferredCurrency: "USD" };
}

function codedError(code: string): Error {
  return Object.assign(new Error(code), { code });
}
