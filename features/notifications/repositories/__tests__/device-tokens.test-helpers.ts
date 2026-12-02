import { jest } from "@jest/globals";

export const mockDoc = jest.fn<(...args: unknown[]) => unknown>();
export const mockSetDoc = jest.fn<(...args: unknown[]) => Promise<unknown>>();
export const mockUpdateDoc = jest.fn<
  (...args: unknown[]) => Promise<unknown>
>();
export const mockDeleteDoc = jest.fn<
  (...args: unknown[]) => Promise<unknown>
>();

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDoc(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  deleteDoc: (...args: unknown[]) => mockDeleteDoc(...args),
}));

jest.mock("@/lib/firebase", () => ({ db: {} }));

/** Clears the mocks and restores the reference shape and happy paths. */
export function setupDeviceTokenMocks() {
  jest.resetAllMocks();
  mockDoc.mockImplementation((...args: unknown[]) => ({
    id: String(args[2]),
    path: `${String(args[1])}/${String(args[2])}`,
  }));
  mockSetDoc.mockResolvedValue(undefined);
  mockUpdateDoc.mockResolvedValue(undefined);
  mockDeleteDoc.mockResolvedValue(undefined);
}
