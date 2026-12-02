import { describe, expect, it, jest } from "@jest/globals";

const mockServiceConstructor = jest.fn<(...args: unknown[]) => void>();
const mockRepository = { kind: "repository" };
const mockAuth = { kind: "auth" };
const mockFriends = { kind: "friends" };
const mockGroups = { kind: "groups" };
const mockGroupExpenses = { kind: "groupExpenses" };
const mockConnectivity = { kind: "connectivity" };
const mockLocalState = { kind: "localState" };
const mockPushTokens = { kind: "pushTokens" };

jest.mock("../account-deletion.service", () => ({
  AccountDeletionService: function AccountDeletionService(
    ...args: unknown[]
  ) {
    mockServiceConstructor(...args);
    return { kind: "service", args };
  },
}));
jest.mock("../../repositories/firebase-account-deletion.repository", () => ({
  FirebaseAccountDeletionRepository: function FirebaseAccountDeletionRepository() {
    return mockRepository;
  },
}));
jest.mock("../../repositories/firebase-account-deletion-auth", () => ({
  FirebaseAccountDeletionAuth: function FirebaseAccountDeletionAuth() {
    return mockAuth;
  },
}));
jest.mock("../account-deletion.ports", () => ({
  createAccountDeletionConnectivityPort: () => mockConnectivity,
  createAccountDeletionLocalStatePort: () => mockLocalState,
  createAccountDeletionPushTokensPort: () => mockPushTokens,
}));
jest.mock("@/features/friends/services/friends.factory", () => ({
  getFriendsService: () => mockFriends,
}));
jest.mock("@/features/groups/services/groups.factory", () => ({
  getGroupsService: () => mockGroups,
}));
jest.mock("@/features/group-expenses/services/group-expenses.factory", () => ({
  getGroupExpensesService: () => mockGroupExpenses,
}));

import { getAccountDeletionService } from "../account-deletion.factory";

describe("getAccountDeletionService", () => {
  it("wires every dependency once and reuses the singleton", () => {
    const first = getAccountDeletionService();
    const second = getAccountDeletionService();

    expect(first).toBe(second);
    expect(mockServiceConstructor).toHaveBeenCalledTimes(1);
    expect(mockServiceConstructor).toHaveBeenCalledWith(
      mockRepository,
      mockAuth,
      mockFriends,
      mockGroups,
      mockGroupExpenses,
      mockConnectivity,
      mockLocalState,
      mockPushTokens,
    );
  });
});
