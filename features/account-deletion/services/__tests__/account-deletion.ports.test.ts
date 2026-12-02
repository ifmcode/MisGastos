import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockFetch = jest.fn<() => Promise<unknown>>();
const mockReadSyncOverview = jest.fn<(uid: string) => Promise<unknown>>();
const mockPurgeAccountLocalData = jest.fn<(uid: string) => Promise<boolean>>();
const mockPurgePushToken = jest.fn<(uid: string) => Promise<boolean>>();
const mockAllowOwnerLocalWrites = jest.fn<(uid: string) => void>();

jest.mock("@react-native-community/netinfo", () => ({
  __esModule: true,
  default: { fetch: () => mockFetch() },
}));
jest.mock("@/features/sync/services/sync-overview", () => ({
  readSyncOverview: (uid: string) => mockReadSyncOverview(uid),
}));
jest.mock("@/features/sync/services/account-local-data", () => ({
  purgeAccountLocalData: (uid: string) => mockPurgeAccountLocalData(uid),
}));
jest.mock("@/features/notifications/services/device-tokens.factory", () => ({
  getDeviceTokensService: () => ({ purgePushToken: mockPurgePushToken }),
}));
jest.mock("@/shared/lib/local-db/owner-revocation", () => ({
  allowOwnerLocalWrites: (uid: string) => mockAllowOwnerLocalWrites(uid),
}));

import {
  createAccountDeletionConnectivityPort,
  createAccountDeletionLocalStatePort,
  createAccountDeletionPushTokensPort,
} from "../account-deletion.ports";

beforeEach(() => {
  jest.clearAllMocks();
  mockFetch.mockResolvedValue({
    isConnected: true,
    isInternetReachable: null,
  });
  mockReadSyncOverview.mockResolvedValue({
    pendingCount: 2,
    conflictCount: 1,
    lastSyncAt: null,
    lastErrorCode: null,
    conflicts: [],
  });
  mockPurgeAccountLocalData.mockResolvedValue(true);
  mockPurgePushToken.mockResolvedValue(true);
});

describe("createAccountDeletionConnectivityPort", () => {
  it("reports online from the NetInfo snapshot", async () => {
    await expect(
      createAccountDeletionConnectivityPort().isOnline(),
    ).resolves.toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("treats an unreachable network as offline", async () => {
    mockFetch.mockResolvedValue({
      isConnected: true,
      isInternetReachable: false,
    });

    await expect(
      createAccountDeletionConnectivityPort().isOnline(),
    ).resolves.toBe(false);
  });

  it("does not block an unmeasured connection", async () => {
    mockFetch.mockResolvedValue({
      isConnected: null,
      isInternetReachable: null,
    });

    await expect(
      createAccountDeletionConnectivityPort().isOnline(),
    ).resolves.toBe(true);
  });
});

describe("createAccountDeletionLocalStatePort", () => {
  it("maps the sync overview to the pending counters", async () => {
    await expect(
      createAccountDeletionLocalStatePort().readPending("user-1"),
    ).resolves.toEqual({ pendingCount: 2, conflictCount: 1 });
    expect(mockReadSyncOverview).toHaveBeenCalledWith("user-1");
  });

  it("purges the local data lazily", async () => {
    await createAccountDeletionLocalStatePort().purge("user-1");

    expect(mockPurgeAccountLocalData).toHaveBeenCalledWith("user-1");
  });

  it("restores local writes when the account survives a failure", () => {
    createAccountDeletionLocalStatePort().restore("user-1");

    expect(mockAllowOwnerLocalWrites).toHaveBeenCalledWith("user-1");
  });
});

describe("createAccountDeletionPushTokensPort", () => {
  it("delegates to the device-token purge", async () => {
    await createAccountDeletionPushTokensPort().purge("user-1");

    expect(mockPurgePushToken).toHaveBeenCalledWith("user-1");
  });
});
