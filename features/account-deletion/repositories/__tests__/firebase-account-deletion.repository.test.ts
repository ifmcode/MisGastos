import { describe, expect, it, jest } from "@jest/globals";

jest.mock("../account-deletion.groups.operations", () => ({
  deleteFriendRequestsOperation: jest.fn(async () => undefined),
  deleteGroupJoinRequestsOperation: jest.fn(async () => undefined),
  deleteReceivedGroupInvitationsOperation: jest.fn(async () => undefined),
}));

jest.mock("../account-deletion.personal.operations", () => ({
  deleteAppliedMutationsOperation: jest.fn(async () => undefined),
  deleteCategoriesOperation: jest.fn(async () => undefined),
  deleteEmailIndexOperation: jest.fn(async () => undefined),
  deleteNotificationsOperation: jest.fn(async () => undefined),
  deletePublicProfileOperation: jest.fn(async () => undefined),
  deleteTransactionsOperation: jest.fn(async () => undefined),
  deleteTransfersOperation: jest.fn(async () => undefined),
  deleteUserDocumentsOperation: jest.fn(async () => undefined),
  deleteWalletsOperation: jest.fn(async () => undefined),
}));

jest.mock("../account-deletion.purge-group.operation", () => ({
  purgeSoleMemberGroupOperation: jest.fn(async () => undefined),
}));

jest.mock("../account-deletion.settlements.operations", () => ({
  unlinkRetainedSettlementsOperation: jest.fn(async () => undefined),
}));

import {
  deleteFriendRequestsOperation,
  deleteGroupJoinRequestsOperation,
  deleteReceivedGroupInvitationsOperation,
} from "../account-deletion.groups.operations";
import {
  deleteAppliedMutationsOperation,
  deleteCategoriesOperation,
  deleteEmailIndexOperation,
  deleteNotificationsOperation,
  deletePublicProfileOperation,
  deleteTransactionsOperation,
  deleteTransfersOperation,
  deleteUserDocumentsOperation,
  deleteWalletsOperation,
} from "../account-deletion.personal.operations";
import { purgeSoleMemberGroupOperation } from "../account-deletion.purge-group.operation";
import { unlinkRetainedSettlementsOperation } from "../account-deletion.settlements.operations";
import { FirebaseAccountDeletionRepository } from "../firebase-account-deletion.repository";
import type { Group } from "@/features/groups/types/group.types";

const GROUP: Group = {
  id: "user-a__group-1",
  ownerId: "user-a",
  createdBy: "user-a",
  memberIds: ["user-a"],
  name: "Viaje",
  description: null,
  defaultCurrency: "EUR",
  joinCode: null,
  simplifyDebts: true,
  memberNames: {},
  createdAt: "2026-11-30T10:00:00.000Z",
  updatedAt: "2026-11-30T10:00:00.000Z",
};

describe("FirebaseAccountDeletionRepository", () => {
  const repository = new FirebaseAccountDeletionRepository();

  it("delegates every personal collection", async () => {
    await repository.deleteTransactions("uid");
    await repository.deleteTransfers("uid");
    await repository.deleteWallets("uid");
    await repository.deleteCategories("uid");
    await repository.deleteNotifications("uid");
    await repository.deleteUserDocuments("uid");
    await repository.deletePublicProfile("uid");
    await repository.deleteEmailIndex("uid", "ada@example.com");
    await repository.deleteAppliedMutations("uid");

    expect(deleteTransactionsOperation).toHaveBeenCalledWith("uid");
    expect(deleteTransfersOperation).toHaveBeenCalledWith("uid");
    expect(deleteWalletsOperation).toHaveBeenCalledWith("uid");
    expect(deleteCategoriesOperation).toHaveBeenCalledWith("uid");
    expect(deleteNotificationsOperation).toHaveBeenCalledWith("uid");
    expect(deleteUserDocumentsOperation).toHaveBeenCalledWith("uid");
    expect(deletePublicProfileOperation).toHaveBeenCalledWith("uid");
    expect(deleteEmailIndexOperation).toHaveBeenCalledWith(
      "uid",
      "ada@example.com",
    );
    expect(deleteAppliedMutationsOperation).toHaveBeenCalledWith("uid");
  });

  it("delegates the pending-request cleanup", async () => {
    await repository.deleteFriendRequests("uid");
    await repository.deleteReceivedGroupInvitations("uid");
    await repository.deleteGroupJoinRequests("uid");

    expect(deleteFriendRequestsOperation).toHaveBeenCalledWith("uid");
    expect(deleteReceivedGroupInvitationsOperation).toHaveBeenCalledWith("uid");
    expect(deleteGroupJoinRequestsOperation).toHaveBeenCalledWith("uid");
  });

  it("delegates settlement unlinking and group purge without touching activity names", async () => {
    await repository.unlinkRetainedSettlements("uid");
    await repository.purgeSoleMemberGroup(GROUP, "uid");

    expect(unlinkRetainedSettlementsOperation).toHaveBeenCalledWith("uid");
    expect(purgeSoleMemberGroupOperation).toHaveBeenCalledWith(GROUP, "uid");
  });
});
