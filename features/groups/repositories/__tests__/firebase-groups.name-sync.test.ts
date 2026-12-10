import { beforeEach, describe, expect, it } from "@jest/globals";

// Imported first so the Firestore mocks are registered before the modules.
import {
  GROUP_DOCUMENT,
  GROUP_ID,
  mockGetDocs,
  mockUpdateDoc,
  mockWhere,
  querySnapshot,
  setupGroupsRepositoryMocks,
} from "./groups-repository.test-helpers";
import { syncGroupMemberNamesOperation } from "../group-name-sync.operation";

beforeEach(setupGroupsRepositoryMocks);

const REF = { path: `groups/${GROUP_ID}` };

function groupSnapshot(memberNames: Record<string, string>) {
  return {
    id: GROUP_ID,
    ref: REF,
    data: () => ({ ...GROUP_DOCUMENT, memberNames }),
  };
}

describe("syncGroupMemberNamesOperation", () => {
  it("writes only the caller's changed key", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        groupSnapshot({ "user-a": "Ana", "user-b": "Bea" }),
        {
          id: "user-a__group-2",
          ref: { path: "groups/user-a__group-2" },
          data: () => ({
            ...GROUP_DOCUMENT,
            id: "user-a__group-2",
            memberNames: { "user-a": "Viejo" },
          }),
        },
      ]),
    );

    await syncGroupMemberNamesOperation("user-a", " Ana ");

    expect(mockWhere).toHaveBeenCalledWith(
      "memberIds",
      "array-contains",
      "user-a",
    );
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: "groups/user-a__group-2" },
      {
        memberNames: { "user-a": "Ana" },
        updatedAt: expect.any(String),
      },
    );
  });

  it("does not rewrite an unchanged name or a malformed group", async () => {
    mockGetDocs.mockResolvedValue(
      querySnapshot([
        groupSnapshot({ "user-a": "Ana" }),
        { id: "broken", ref: { path: "groups/broken" }, data: () => ({}) },
      ]),
    );

    await syncGroupMemberNamesOperation("user-a", "Ana");

    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("reads nothing for a blank name", async () => {
    await syncGroupMemberNamesOperation("user-a", null);

    expect(mockGetDocs).not.toHaveBeenCalled();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});
