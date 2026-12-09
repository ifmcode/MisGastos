import { describe, expect, it } from "@jest/globals";

import type { GroupBalances, GroupDebt } from "../../types/group-balance.types";
import {
  excludeGroupOrphanDebts,
  getGroupOrphanDebtKey,
  getGroupOrphanDebts,
  getGroupSettlementDebtLists,
} from "../group-orphan-debts";

function buildDebt(overrides: Partial<GroupDebt> = {}): GroupDebt {
  return {
    currency: "EUR",
    fromUserId: "user-d",
    toUserId: "user-b",
    amountCents: 1000,
    ...overrides,
  };
}

// Reviewer scenario: A paid for B (B owes A) and B paid for D (D owes B). The
// deleted D no longer belongs to the group, so the direct ledger keeps D->B
// while the simplification reroutes the same money as D->A.
const bOwesA = buildDebt({
  fromUserId: "user-b",
  toUserId: "user-a",
});
const dOwesB = buildDebt({
  fromUserId: "user-d",
  toUserId: "user-b",
});
const simplifiedDOwesA = buildDebt({
  fromUserId: "user-d",
  toUserId: "user-a",
});
const memberIds = ["user-a", "user-b"];

describe("getGroupOrphanDebts", () => {
  it("uses the direct ledger when the simplification reroutes the pair", () => {
    expect(getGroupOrphanDebts([bOwesA, dOwesB], memberIds, "user-b")).toEqual([
      dOwesB,
    ]);
  });

  it("keeps only the viewer pairs whose counterparty is gone", () => {
    expect(getGroupOrphanDebts([bOwesA, dOwesB], memberIds, "user-a")).toEqual(
      [],
    );
    expect(getGroupOrphanDebts([dOwesB], ["user-a"], "user-b")).toEqual([]);
  });

  it("sorts deterministically, EUR first and then by pair", () => {
    const early = buildDebt({ fromUserId: "user-d" });
    const late = buildDebt({ fromUserId: "user-z" });
    const usd = buildDebt({ currency: "USD", fromUserId: "user-d" });

    expect(
      getGroupOrphanDebts([usd, late, early], ["user-b"], "user-b"),
    ).toEqual([early, late, usd]);
  });

  it("returns nothing without a viewer or a valid pair", () => {
    expect(getGroupOrphanDebts([dOwesB], memberIds, "")).toEqual([]);
    expect(
      getGroupOrphanDebts([buildDebt({ amountCents: 0 })], memberIds, "user-b"),
    ).toEqual([]);
  });
});

describe("getGroupOrphanDebtKey", () => {
  it("uses the currency and the trimmed pair", () => {
    expect(
      getGroupOrphanDebtKey(
        buildDebt({ fromUserId: " user-b ", toUserId: " user-a " }),
      ),
    ).toBe(getGroupOrphanDebtKey(bOwesA));
  });

  it("keeps different currencies as different keys", () => {
    expect(getGroupOrphanDebtKey(buildDebt({ currency: "USD" }))).not.toBe(
      getGroupOrphanDebtKey(buildDebt({ currency: "EUR" })),
    );
  });
});

describe("getGroupSettlementDebtLists", () => {
  it("does not duplicate orphan edges in direct mode", () => {
    const balances: GroupBalances = {
      currencies: [],
      debts: [bOwesA, dOwesB],
      directDebts: [bOwesA, dOwesB],
      simplifyDebts: false,
    };

    const lists = getGroupSettlementDebtLists(balances, memberIds, "user-b");

    expect(lists.orphanDebts).toEqual([dOwesB]);
    expect(lists.debts).toEqual([bOwesA]);
  });

  it("keeps the simplified normal list and exposes the direct orphan pair", () => {
    const balances: GroupBalances = {
      currencies: [],
      debts: [simplifiedDOwesA],
      directDebts: [bOwesA, dOwesB],
      simplifyDebts: true,
    };

    const lists = getGroupSettlementDebtLists(balances, memberIds, "user-b");

    expect(lists.debts).toEqual([simplifiedDOwesA]);
    expect(lists.orphanDebts).toEqual([dOwesB]);
  });

  it("returns empty lists without balances", () => {
    expect(getGroupSettlementDebtLists(null, memberIds, "user-b")).toEqual({
      debts: [],
      orphanDebts: [],
    });
  });
});

describe("excludeGroupOrphanDebts", () => {
  it("drops every direct pair present in the orphan list", () => {
    expect(excludeGroupOrphanDebts([bOwesA, dOwesB], [dOwesB])).toEqual([
      bOwesA,
    ]);
  });
});
