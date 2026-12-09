import { describe, expect, it, jest } from "@jest/globals";

jest.mock("../../repositories/firebase-group-expenses.repository", () => ({
  FirebaseGroupExpensesRepository: jest.fn(() => ({ kind: "expenses" })),
}));

jest.mock("../../repositories/firebase-group-settlements.repository", () => ({
  FirebaseGroupSettlementsRepository: jest.fn(() => ({ kind: "settlements" })),
}));

jest.mock("@/features/groups/repositories/firebase-groups.repository", () => ({
  FirebaseGroupsRepository: jest.fn(() => ({ kind: "groups" })),
}));

jest.mock("@/features/friends/repositories/firebase-friends.repository", () => ({
  FirebaseFriendsRepository: jest.fn(() => ({ kind: "friends" })),
}));

import { FirebaseFriendsRepository } from "@/features/friends/repositories/firebase-friends.repository";
import { FirebaseGroupsRepository } from "@/features/groups/repositories/firebase-groups.repository";

import { FirebaseGroupExpensesRepository } from "../../repositories/firebase-group-expenses.repository";
import { FirebaseGroupSettlementsRepository } from "../../repositories/firebase-group-settlements.repository";
import { getGroupSettlementsService } from "../group-settlements.factory";

describe("getGroupSettlementsService", () => {
  it("reuses one service wired to Firestore", () => {
    const service = getGroupSettlementsService();

    expect(getGroupSettlementsService()).toBe(service);
    expect(FirebaseGroupSettlementsRepository).toHaveBeenCalledTimes(1);
    expect(FirebaseGroupExpensesRepository).toHaveBeenCalledTimes(1);
    expect(FirebaseGroupsRepository).toHaveBeenCalledTimes(1);
    expect(FirebaseFriendsRepository).toHaveBeenCalledTimes(1);
  });
});
