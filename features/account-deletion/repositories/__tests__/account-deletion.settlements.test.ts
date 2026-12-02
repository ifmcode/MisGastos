import { beforeEach, describe, expect, it } from "@jest/globals";

import {
  documentSnapshot,
  mockBatches,
  mockGetDocs,
  mockWhere,
  querySnapshot,
  setupAccountDeletionMocks,
} from "./account-deletion.test-helpers";
import { unlinkRetainedSettlementsOperation } from "../account-deletion.settlements.operations";

beforeEach(setupAccountDeletionMocks);

describe("unlinkRetainedSettlementsOperation", () => {
  it("clears the receiver link only on the account's active settlements", async () => {
    mockGetDocs
      .mockResolvedValueOnce(
        querySnapshot([
          documentSnapshot("direct-owned", {
            toUserId: "user-a",
            deletedAt: null,
            revision: 2,
            receiverWalletId: "wallet-1",
            receiverCategoryId: "category-1",
            receiverTransactionId: "movement-1",
          }),
          documentSnapshot("direct-debtor", {
            fromUserId: "user-a",
            toUserId: "user-b",
            deletedAt: null,
            revision: 1,
            receiverWalletId: "wallet-2",
            receiverCategoryId: "category-2",
            receiverTransactionId: "movement-2",
          }),
          documentSnapshot("direct-deleted", {
            toUserId: "user-a",
            deletedAt: "2026-11-30T10:00:00.000Z",
            revision: 3,
            receiverWalletId: "wallet-3",
            receiverCategoryId: "category-3",
            receiverTransactionId: "movement-3",
          }),
          documentSnapshot("direct-clean", {
            toUserId: "user-a",
            deletedAt: null,
            revision: 4,
            receiverWalletId: null,
            receiverCategoryId: null,
            receiverTransactionId: null,
          }),
        ]),
      )
      .mockResolvedValueOnce(
        querySnapshot([
          documentSnapshot("group-owned", {
            toUserId: "user-a",
            deletedAt: null,
            revision: 0,
            receiverWalletId: "wallet-4",
            receiverCategoryId: "category-4",
            receiverTransactionId: "movement-4",
          }),
        ]),
      );

    await unlinkRetainedSettlementsOperation("user-a");

    expect(mockWhere.mock.calls).toEqual([
      ["participantIds", "array-contains", "user-a"],
      ["participantIds", "array-contains", "user-a"],
    ]);
    expect(mockBatches).toHaveLength(1);
    expect(mockBatches[0].updates).toEqual([
      {
        ref: { id: "direct-owned" },
        data: {
          receiverWalletId: null,
          receiverCategoryId: null,
          receiverTransactionId: null,
          updatedAt: expect.any(String),
          revision: 3,
        },
      },
      {
        ref: { id: "group-owned" },
        data: {
          receiverWalletId: null,
          receiverCategoryId: null,
          receiverTransactionId: null,
          updatedAt: expect.any(String),
          revision: 1,
        },
      },
    ]);
  });

  it("writes nothing when every link is already empty", async () => {
    await unlinkRetainedSettlementsOperation("user-a");

    expect(mockBatches).toEqual([]);
  });
});
