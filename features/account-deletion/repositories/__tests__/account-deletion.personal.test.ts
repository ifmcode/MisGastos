import { beforeEach, describe, expect, it } from "@jest/globals";

import {
  collectionPaths,
  documentSnapshot,
  mockBatches,
  mockCollection,
  mockDeleteDoc,
  mockDoc,
  mockGetDoc,
  mockGetDocs,
  mockQuery,
  mockWhere,
  querySnapshot,
  setupAccountDeletionMocks,
} from "./account-deletion.test-helpers";
import {
  deleteAppliedMutationsOperation,
  deleteCategoriesOperation,
  deleteDocumentsWhereOperation,
  deleteEmailIndexOperation,
  deleteNotificationsOperation,
  deletePublicProfileOperation,
  deleteTransactionsOperation,
  deleteTransfersOperation,
  deleteUserDocumentsOperation,
  deleteWalletsOperation,
} from "../account-deletion.personal.operations";

beforeEach(setupAccountDeletionMocks);

const OWNED_OPERATIONS: Array<{
  name: string;
  run: (uid: string) => Promise<void>;
  collection: string;
  field: string;
}> = [
  { name: "transactions", run: deleteTransactionsOperation, collection: "transactions", field: "ownerId" },
  { name: "transfers", run: deleteTransfersOperation, collection: "transfers", field: "ownerId" },
  { name: "wallets", run: deleteWalletsOperation, collection: "wallets", field: "ownerId" },
  { name: "categories", run: deleteCategoriesOperation, collection: "categories", field: "ownerId" },
  { name: "notifications", run: deleteNotificationsOperation, collection: "notifications", field: "userId" },
  { name: "users", run: deleteUserDocumentsOperation, collection: "users", field: "uid" },
  { name: "appliedMutations", run: deleteAppliedMutationsOperation, collection: "appliedMutations", field: "ownerId" },
];

describe("personal purge operations", () => {
  it.each(OWNED_OPERATIONS)(
    "queries $collection by $field and deletes every result",
    async ({ run, collection, field }) => {
      mockGetDocs.mockResolvedValue(
        querySnapshot([
          documentSnapshot("doc-1"),
          documentSnapshot("doc-2"),
        ]),
      );

      await run("user-1");

      expect(mockCollection).toHaveBeenCalledWith({}, collection);
      expect(mockWhere).toHaveBeenCalledWith(field, "==", "user-1");
      expect(mockGetDocs).toHaveBeenCalledWith({
        kind: "query",
        args: [
          { kind: "collection", path: collection },
          { kind: "where", args: [field, "==", "user-1"] },
        ],
      });
      expect(mockBatches).toHaveLength(1);
      expect(mockBatches[0].deletes).toEqual([
        { id: "doc-1" },
        { id: "doc-2" },
      ]);
      expect(mockBatches[0].commits).toBe(1);
    },
  );

  it("does not write when the query is empty", async () => {
    await deleteTransactionsOperation("user-1");

    expect(mockBatches).toEqual([]);
  });

  it("chunks more than 400 deletes into several batches", async () => {
    const documents = Array.from({ length: 900 }, (_, index) =>
      documentSnapshot(`doc-${index}`),
    );
    mockGetDocs.mockResolvedValue(querySnapshot(documents));

    await deleteDocumentsWhereOperation("transactions", "ownerId", "user-1");

    expect(mockBatches.map((batch) => batch.deletes.length)).toEqual([
      400, 400, 100,
    ]);
    expect(mockBatches.every((batch) => batch.commits === 1)).toBe(true);
  });
});

describe("deletePublicProfileOperation", () => {
  it("deletes the deterministic document", async () => {
    await deletePublicProfileOperation("user-1");

    expect(mockDoc).toHaveBeenCalledWith({}, "publicProfiles", "user-1");
    expect(mockDeleteDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "publicProfiles/user-1" }),
    );
  });

  it("ignores a missing document", async () => {
    mockDeleteDoc.mockRejectedValue(
      Object.assign(new Error("not-found"), { code: "not-found" }),
    );

    await expect(
      deletePublicProfileOperation("user-1"),
    ).resolves.toBeUndefined();
  });

  it("propagates any other failure", async () => {
    mockDeleteDoc.mockRejectedValue(new Error("denied"));

    await expect(deletePublicProfileOperation("user-1")).rejects.toThrow(
      "denied",
    );
  });
});

describe("deleteEmailIndexOperation", () => {
  function existingIndex(uid: string) {
    return { exists: () => true, data: () => ({ uid }) };
  }

  it("deletes the deterministic document with the normalized email", async () => {
    mockGetDoc.mockResolvedValue(existingIndex("user-1"));

    await deleteEmailIndexOperation("user-1", "  Ada@Example.COM ");

    expect(mockDoc).toHaveBeenCalledWith({}, "emailIndex", "ada@example.com");
    expect(mockGetDoc).toHaveBeenCalledTimes(1);
    expect(mockDeleteDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "emailIndex/ada@example.com" }),
    );
  });

  it("reads and writes nothing when the email is empty", async () => {
    await deleteEmailIndexOperation("user-1", "   ");

    expect(mockGetDoc).not.toHaveBeenCalled();
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it("skips a missing document", async () => {
    await deleteEmailIndexOperation("user-1", "ada@example.com");

    expect(mockGetDoc).toHaveBeenCalledTimes(1);
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it("skips an index owned by another uid", async () => {
    mockGetDoc.mockResolvedValue(existingIndex("user-2"));

    await deleteEmailIndexOperation("user-1", "ada@example.com");

    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it("ignores a not-found race while deleting", async () => {
    mockGetDoc.mockResolvedValue(existingIndex("user-1"));
    mockDeleteDoc.mockRejectedValue(
      Object.assign(new Error("not-found"), { code: "not-found" }),
    );

    await expect(
      deleteEmailIndexOperation("user-1", "ada@example.com"),
    ).resolves.toBeUndefined();
  });

  it("propagates any other failure", async () => {
    mockGetDoc.mockResolvedValue(existingIndex("user-1"));
    mockDeleteDoc.mockRejectedValue(new Error("denied"));

    await expect(
      deleteEmailIndexOperation("user-1", "ada@example.com"),
    ).rejects.toThrow("denied");
  });
});

describe("query shape", () => {
  it("uses a single-field equality query, so no composite index is needed", async () => {
    await deleteWalletsOperation("user-1");

    expect(collectionPaths()).toEqual(["wallets"]);
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });
});
