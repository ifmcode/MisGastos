import { jest } from "@jest/globals";

export const mockCollection = jest.fn<(...args: unknown[]) => unknown>();
export const mockQuery = jest.fn<(...args: unknown[]) => unknown>();
export const mockWhere = jest.fn<(...args: unknown[]) => unknown>();
export const mockDoc = jest.fn<(...args: unknown[]) => unknown>();
export const mockGetDoc = jest.fn<(...args: unknown[]) => Promise<unknown>>();
export const mockGetDocs = jest.fn<(...args: unknown[]) => Promise<unknown>>();
export const mockDeleteDoc = jest.fn<
  (...args: unknown[]) => Promise<unknown>
>();

export interface MockBatch {
  deletes: unknown[];
  updates: Array<{ ref: unknown; data: Record<string, unknown> }>;
  commits: number;
}

export const mockBatches: MockBatch[] = [];

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollection(...args),
  query: (...args: unknown[]) => mockQuery(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  doc: (...args: unknown[]) => mockDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  deleteDoc: (...args: unknown[]) => mockDeleteDoc(...args),
  writeBatch: () => {
    const batch: MockBatch = { deletes: [], updates: [], commits: 0 };
    mockBatches.push(batch);

    return {
      delete: (reference: unknown) => batch.deletes.push(reference),
      update: (reference: unknown, data: Record<string, unknown>) =>
        batch.updates.push({ ref: reference, data }),
      commit: async () => {
        batch.commits += 1;
      },
    };
  },
}));

jest.mock("@/lib/firebase", () => ({ db: {} }));

/** Clears the Firestore mocks and restores the reference shapes. */
export function setupAccountDeletionMocks(): void {
  jest.clearAllMocks();
  mockBatches.length = 0;
  mockCollection.mockImplementation((...args: unknown[]) => ({
    kind: "collection",
    path: args.slice(1).join("/"),
  }));
  mockQuery.mockImplementation((...args: unknown[]) => ({ kind: "query", args }));
  mockWhere.mockImplementation((...args: unknown[]) => ({ kind: "where", args }));
  mockDoc.mockImplementation((...args: unknown[]) => ({
    kind: "doc",
    path: args.slice(1).join("/"),
    id: args[2],
  }));
  mockGetDocs.mockResolvedValue({ docs: [] });
  mockGetDoc.mockResolvedValue({ exists: () => false, data: () => undefined });
  mockDeleteDoc.mockResolvedValue(undefined);
}

/** One document snapshot with a ref the batch helper can delete. */
export function documentSnapshot(
  id: string,
  data: Record<string, unknown> = {},
): { id: string; data: () => Record<string, unknown>; ref: { id: string } } {
  return { id, data: () => data, ref: { id } };
}

export function querySnapshot(
  documents: Array<ReturnType<typeof documentSnapshot>>,
): { docs: Array<ReturnType<typeof documentSnapshot>> } {
  return { docs: documents };
}

/** Collection paths passed to `collection(db, ...path)`, in call order. */
export function collectionPaths(): string[] {
  return mockCollection.mock.calls.map((args) => args.slice(1).join("/"));
}
