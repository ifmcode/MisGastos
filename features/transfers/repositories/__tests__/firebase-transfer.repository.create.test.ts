import { beforeEach, describe, expect, it } from "@jest/globals";

// Imported first so the Firestore mocks are registered before the repository.
import {
  fromWalletRef,
  mockCollection,
  mockDoc,
  mockRunTransaction,
  mockWalletSnapshots,
  walletDocument,
  setupTransferRepositoryMocks,
  snapshot,
  toWalletRef,
  transactionGet,
  transactionSet,
  transactionUpdate,
  transferDocument,
  transferRef,
  validDto,
} from "./transfer-repository.test-helpers";
import { FirebaseTransferRepository } from "../firebase-transfer.repository";

beforeEach(setupTransferRepositoryMocks);

describe("FirebaseTransferRepository.createTransfer", () => {
  it("moves the money and stores the transfer inside one transaction", async () => {
    mockWalletSnapshots();

    const repository = new FirebaseTransferRepository();
    const result = await repository.createTransfer("user-1", validDto);

    expect(mockCollection).toHaveBeenCalledWith(
      { name: "test-db" },
      "transfers",
    );
    expect(mockDoc).toHaveBeenCalledWith(
      { name: "test-db" },
      "wallets",
      "wallet-1",
    );
    expect(mockDoc).toHaveBeenCalledWith(
      { name: "test-db" },
      "wallets",
      "wallet-2",
    );
    expect(mockRunTransaction).toHaveBeenCalledWith(
      { name: "test-db" },
      expect.any(Function),
    );

    expect(transactionGet).toHaveBeenCalledWith(fromWalletRef);
    expect(transactionGet).toHaveBeenCalledWith(toWalletRef);

    expect(transactionSet).toHaveBeenCalledWith(
      transferRef,
      expect.objectContaining({
        fromWalletId: "wallet-1",
        toWalletId: "wallet-2",
        amount: 25.5,
        currency: "EUR",
        date: "2026-10-29",
        notes: "Ahorro mensual",
        ownerId: "user-1",
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      }),
    );

    expect(transactionUpdate).toHaveBeenCalledWith(
      fromWalletRef,
      expect.objectContaining({ balance: 74.5, updatedAt: expect.any(String) }),
    );
    expect(transactionUpdate).toHaveBeenCalledWith(
      toWalletRef,
      expect.objectContaining({ balance: 125.5, updatedAt: expect.any(String) }),
    );

    expect(result.transfer).toMatchObject({
      id: "transfer-1",
      fromWalletId: "wallet-1",
      toWalletId: "wallet-2",
      amount: 25.5,
      currency: "EUR",
      date: "2026-10-29",
      notes: "Ahorro mensual",
      ownerId: "user-1",
    });
    expect(result.transfer.createdAt).toBe(result.transfer.updatedAt);
    expect(result.wallets.map((wallet) => wallet.id)).toEqual([
      "wallet-1",
      "wallet-2",
    ]);
    expect(result.wallets[0]?.balance).toBe(74.5);
    expect(result.wallets[1]?.balance).toBe(125.5);
  });

  it("does not store notes when they are empty", async () => {
    mockWalletSnapshots();

    const repository = new FirebaseTransferRepository();
    await repository.createTransfer("user-1", { ...validDto, notes: "   " });

    const payload = transactionSet.mock.calls[0]?.[1];

    expect(payload).not.toHaveProperty("notes");
  });

  it("writes the initial revision and bumps both wallet revisions", async () => {
    mockWalletSnapshots({ revision: 2 }, { revision: 5 });

    const result = await new FirebaseTransferRepository().createTransfer(
      "user-1",
      validDto,
    );

    expect(transactionSet.mock.calls[0]?.[1]).toHaveProperty("revision", 0);
    expect(transactionUpdate).toHaveBeenCalledWith(
      fromWalletRef,
      expect.objectContaining({ revision: 3 }),
    );
    expect(transactionUpdate).toHaveBeenCalledWith(
      toWalletRef,
      expect.objectContaining({ revision: 6 }),
    );
    expect(result.transfer.revision).toBe(0);
  });

  it("restores a soft-deleted transfer with the provided import id", async () => {
    transactionGet
      .mockResolvedValueOnce(
        snapshot(
          "transfer-1",
          transferDocument({
            deletedAt: "2026-10-30T10:00:00.000Z",
            revision: 2,
          }),
        ),
      )
      .mockResolvedValueOnce(snapshot("wallet-1", walletDocument()))
      .mockResolvedValueOnce(snapshot("wallet-2", walletDocument()));

    const result = await new FirebaseTransferRepository().createTransfer(
      "user-1",
      { ...validDto, id: "transfer-1", restoreDeleted: true },
    );

    expect(transactionSet).not.toHaveBeenCalled();
    expect(transactionUpdate).toHaveBeenCalledWith(
      transferRef,
      expect.objectContaining({
        revision: 3,
        deletedAt: null,
        createdAt: "2026-10-29T10:00:00.000Z",
      }),
    );
    expect(result.transfer).toMatchObject({
      id: "transfer-1",
      revision: 3,
      createdAt: "2026-10-29T10:00:00.000Z",
    });
  });

  it("rejects restoring an active transfer id", async () => {
    transactionGet.mockResolvedValueOnce(
      snapshot("transfer-1", transferDocument({ revision: 2 })),
    );

    await expect(
      new FirebaseTransferRepository().createTransfer("user-1", {
        ...validDto,
        id: "transfer-1",
        restoreDeleted: true,
      }),
    ).rejects.toMatchObject({ code: "TRANSFER_INVALID" });
    expect(transactionUpdate).not.toHaveBeenCalled();
  });

  it("writes the transfer under the provided client id", async () => {
    mockWalletSnapshots();

    const result = await new FirebaseTransferRepository().createTransfer(
      "user-1",
      { ...validDto, id: "  client-transfer  " },
    );

    expect(transactionSet).toHaveBeenCalledWith(
      { kind: "transfer", id: "client-transfer" },
      expect.objectContaining({ ownerId: "user-1" }),
    );
    expect(result.transfer.id).toBe("client-transfer");
  });
});
