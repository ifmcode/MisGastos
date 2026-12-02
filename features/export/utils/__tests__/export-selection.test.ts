import { describe, expect, it } from "@jest/globals";
import {
  makeCategory,
  makeSampleSnapshot,
  makeTransaction,
  makeTransfer,
  makeWallet,
} from "@/features/export/__tests__/export.fixtures";
import { ExportServiceError } from "@/features/export/utils/export.errors";
import {
  compareByRecency,
  selectExportData,
  sortByRecency,
} from "@/features/export/utils/export-selection";
import type { ExportRequest } from "@/features/export/types/export.types";

const ALL_REQUEST: ExportRequest = {
  scope: { kind: "all" },
  range: { from: null, to: null },
};

function expectCode(run: () => unknown, code: string): void {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ExportServiceError);
    expect((error as ExportServiceError).code).toBe(code);
    return;
  }
  throw new Error("Expected the call to throw");
}

describe("export-selection", () => {
  it("includes every wallet, movement, transfer and category in all scope", () => {
    const snapshot = makeSampleSnapshot();

    const selection = selectExportData(snapshot, ALL_REQUEST);

    expect(selection.scopeWallet).toBeNull();
    expect(selection.wallets).toHaveLength(2);
    expect(selection.wallets.map((wallet) => wallet.name)).toEqual([
      "Ahorros",
      "Cartera principal",
    ]);
    expect(selection.transactions).toHaveLength(6);
    expect(selection.transfers).toHaveLength(3);
    expect(selection.categories).toHaveLength(2);
  });

  it("keeps archived wallets in all scope", () => {
    const snapshot = makeSampleSnapshot();

    const selection = selectExportData(snapshot, ALL_REQUEST);

    expect(
      selection.wallets.some((wallet) => wallet.archivedAt !== undefined),
    ).toBe(true);
  });

  it("selects only the requested wallet and its transfers", () => {
    const snapshot = makeSampleSnapshot();

    const selection = selectExportData(snapshot, {
      scope: { kind: "wallet", walletId: "w-2" },
      range: { from: null, to: null },
    });

    expect(selection.scopeWallet?.id).toBe("w-2");
    expect(selection.wallets.map((wallet) => wallet.id)).toEqual(["w-2"]);
    expect(selection.transactions.map((transaction) => transaction.id)).toEqual([
      "exp-002",
      "inc-002",
    ]);
    expect(selection.transfers.map((transfer) => transfer.id)).toEqual([
      "tr-001",
      "tr-002",
      "tr-003",
    ]);
    expect(selection.categories).toHaveLength(2);
  });

  it("excludes another wallet's movements and unrelated transfers", () => {
    const snapshot = makeSampleSnapshot({
      transactions: [
        makeTransaction({ id: "mine", walletId: "w-1" }),
        makeTransaction({ id: "other", walletId: "w-9" }),
      ],
      transfers: [
        makeTransfer({ id: "from", fromWalletId: "w-1", toWalletId: "w-9" }),
        makeTransfer({ id: "to", fromWalletId: "w-9", toWalletId: "w-1" }),
        makeTransfer({ id: "none", fromWalletId: "w-8", toWalletId: "w-9" }),
      ],
    });

    const selection = selectExportData(snapshot, {
      scope: { kind: "wallet", walletId: "w-1" },
      range: { from: null, to: null },
    });

    expect(selection.transactions.map((transaction) => transaction.id)).toEqual([
      "mine",
    ]);
    expect(selection.transfers.map((transfer) => transfer.id)).toEqual([
      "from",
      "to",
    ]);
  });

  it("allows selecting an archived wallet", () => {
    const snapshot = makeSampleSnapshot();

    const selection = selectExportData(snapshot, {
      scope: { kind: "wallet", walletId: "w-2" },
      range: { from: null, to: null },
    });

    expect(selection.scopeWallet?.archivedAt).toBe("2026-11-15T00:00:00Z");
  });

  it("drops soft-deleted movements and transfers", () => {
    const snapshot = makeSampleSnapshot({
      transactions: [
        makeTransaction({ id: "active" }),
        makeTransaction({ id: "deleted", deletedAt: "2026-11-20T00:00:00Z" }),
      ],
      transfers: [
        makeTransfer({ id: "active" }),
        makeTransfer({ id: "deleted", deletedAt: "2026-11-20T00:00:00Z" }),
      ],
    });

    const selection = selectExportData(snapshot, ALL_REQUEST);

    expect(selection.transactions.map((transaction) => transaction.id)).toEqual([
      "active",
    ]);
    expect(selection.transfers.map((transfer) => transfer.id)).toEqual([
      "active",
    ]);
  });

  it("filters both movements and transfers by the inclusive range", () => {
    const snapshot = makeSampleSnapshot({
      transactions: [
        makeTransaction({ id: "before", date: "2026-10-31" }),
        makeTransaction({ id: "from", date: "2026-11-01" }),
        makeTransaction({ id: "to", date: "2026-11-30" }),
        makeTransaction({ id: "after", date: "2026-12-01" }),
      ],
      transfers: [
        makeTransfer({ id: "before", date: "2026-10-31" }),
        makeTransfer({ id: "inside", date: "2026-11-15" }),
        makeTransfer({ id: "after", date: "2026-12-01" }),
      ],
    });

    const selection = selectExportData(snapshot, {
      scope: { kind: "all" },
      range: { from: "2026-11-01", to: "2026-11-30" },
    });

    expect(selection.transactions.map((transaction) => transaction.id)).toEqual([
      "to",
      "from",
    ]);
    expect(selection.transfers.map((transfer) => transfer.id)).toEqual([
      "inside",
    ]);
    expect(selection.range).toEqual({
      from: "2026-11-01",
      to: "2026-11-30",
    });
  });

  it("rejects a wallet scope whose id does not exist", () => {
    const snapshot = makeSampleSnapshot();

    expectCode(
      () =>
        selectExportData(snapshot, {
          scope: { kind: "wallet", walletId: "missing" },
          range: { from: null, to: null },
        }),
      "WALLET_NOT_FOUND",
    );
    expectCode(
      () =>
        selectExportData(snapshot, {
          scope: { kind: "wallet", walletId: "  " },
          range: { from: null, to: null },
        }),
      "WALLET_NOT_FOUND",
    );
  });

  it("propagates the invalid range error", () => {
    const snapshot = makeSampleSnapshot();

    expectCode(
      () =>
        selectExportData(snapshot, {
          scope: { kind: "all" },
          range: { from: "2026-12-31", to: "2026-01-01" },
        }),
      "INVALID_RANGE",
    );
  });

  it("orders records by date desc, createdAt desc and id asc", () => {
    const records = [
      makeTransaction({ id: "b", date: "2026-11-10" }),
      makeTransaction({ id: "old", date: "2026-11-09", createdAt: "2026-11-01T00:00:00.000Z" }),
      makeTransaction({ id: "a", date: "2026-11-10" }),
      makeTransaction({ id: "newest", date: "2026-11-10", createdAt: "2026-11-20T00:00:00.000Z" }),
    ];

    expect(sortByRecency(records).map((record) => record.id)).toEqual([
      "newest",
      "a",
      "b",
      "old",
    ]);
  });

  it("sorts wallets and categories by name", () => {
    const snapshot = makeSampleSnapshot({
      wallets: [
        makeWallet({ id: "w-1", name: "Zeta" }),
        makeWallet({ id: "w-2", name: "alfa" }),
      ],
      categories: [
        makeCategory({ id: "c-1", name: "Transporte" }),
        makeCategory({ id: "c-2", name: "Alimentación" }),
      ],
    });

    const selection = selectExportData(snapshot, ALL_REQUEST);

    expect(selection.wallets.map((wallet) => wallet.name)).toEqual([
      "alfa",
      "Zeta",
    ]);
    expect(selection.categories.map((category) => category.name)).toEqual([
      "Alimentación",
      "Transporte",
    ]);
  });

  it("treats an unusable createdAt as the oldest record", () => {
    const older = makeTransaction({
      id: "a",
      date: "2026-11-10",
      createdAt: "not-a-date",
    });
    const newer = makeTransaction({
      id: "b",
      date: "2026-11-10",
      createdAt: "2026-11-20T00:00:00.000Z",
    });

    expect(compareByRecency(older, newer)).toBeGreaterThan(0);
    expect(compareByRecency(newer, older)).toBeLessThan(0);
  });

  it("orders records with different dates in both directions", () => {
    const older = makeTransaction({ id: "older", date: "2026-11-01" });
    const newer = makeTransaction({ id: "newer", date: "2026-11-30" });

    expect(compareByRecency(older, newer)).toBe(1);
    expect(compareByRecency(newer, older)).toBe(-1);
  });

  it("accepts a Date createdAt", () => {
    const older = makeTransaction({
      id: "a",
      date: "2026-11-10",
      createdAt: new Date("2026-11-01T00:00:00.000Z"),
    });
    const newer = makeTransaction({
      id: "b",
      date: "2026-11-10",
      createdAt: new Date("2026-11-20T00:00:00.000Z"),
    });

    expect(compareByRecency(older, newer)).toBeGreaterThan(0);
  });
});
