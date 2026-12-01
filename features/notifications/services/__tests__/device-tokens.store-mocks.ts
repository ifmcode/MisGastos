import { jest } from "@jest/globals";

export const mockStore = {
  save: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  read: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  clear: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
};

jest.mock("../device-token-store", () => ({
  saveRegisteredDeviceToken: (...args: unknown[]) => mockStore.save(...args),
  readRegisteredDeviceToken: (...args: unknown[]) => mockStore.read(...args),
  clearRegisteredDeviceToken: (...args: unknown[]) => mockStore.clear(...args),
}));

/** Resets the store spies and restores the default (empty storage) answers. */
export function setupStoreMocks() {
  mockStore.save.mockReset().mockResolvedValue(undefined);
  mockStore.read.mockReset().mockResolvedValue(null);
  mockStore.clear.mockReset().mockResolvedValue(undefined);
}
