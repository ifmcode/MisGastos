import { describe, expect, it } from "@jest/globals";

import { createGroupsHarness } from "./groups-service.harness";

describe("GroupsService.transferOwnershipForDeletion", () => {
  it("reuses the owner transfer without reading the ledger", async () => {
    const { repository, balances, service } = createGroupsHarness();
    const group = repository.seedGroup({ memberIds: ["user-a", "user-b"] });

    const updated = await service.transferOwnershipForDeletion(
      "user-a",
      group.id,
      " user-b ",
    );

    expect(updated).toMatchObject({
      ownerId: "user-b",
      memberIds: ["user-b", "user-a"],
    });
    expect(repository.transfers[0]).toMatchObject({
      groupId: group.id,
      actorId: "user-a",
      newOwnerId: "user-b",
      updatedAt: expect.any(String),
    });
    expect(balances.calls).toEqual([]);
  });

  it("keeps the owner and active-member checks", async () => {
    const { repository, service } = createGroupsHarness();
    const group = repository.seedGroup({ memberIds: ["user-a", "user-b"] });

    await expect(
      service.transferOwnershipForDeletion("user-b", group.id, "user-a"),
    ).rejects.toMatchObject({ code: "NOT_GROUP_OWNER" });
    await expect(
      service.transferOwnershipForDeletion("user-a", group.id, "user-z"),
    ).rejects.toMatchObject({ code: "INVALID_OWNERSHIP_TARGET" });
    expect(repository.transfers).toEqual([]);
  });
});
