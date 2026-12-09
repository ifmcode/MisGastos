import { describe, expect, it } from "@jest/globals";

import type { GroupDebt } from "../../types/group-balance.types";
import {
  getGroupDebtCounterpartyUid,
  resolveGroupDebtAction,
} from "../group-debt-actions";

function buildDebt(overrides: Partial<GroupDebt> = {}): GroupDebt {
  return {
    currency: "EUR",
    fromUserId: "debtor",
    toUserId: "creditor",
    amountCents: 1000,
    ...overrides,
  };
}

describe("resolveGroupDebtAction", () => {
  it("offers the normal settle to the debtor when both sides are members", () => {
    expect(
      resolveGroupDebtAction(buildDebt(), "debtor", ["debtor", "creditor"]),
    ).toBe("settle");
  });

  it("offers the normal settle to the creditor when both sides are members", () => {
    expect(
      resolveGroupDebtAction(buildDebt(), "creditor", ["debtor", "creditor"]),
    ).toBe("settle");
  });

  it("offers a write-off to the remaining debtor", () => {
    expect(resolveGroupDebtAction(buildDebt(), "debtor", ["debtor"])).toBe(
      "write-off",
    );
  });

  it("offers a write-off to the remaining creditor", () => {
    expect(resolveGroupDebtAction(buildDebt(), "creditor", ["creditor"])).toBe(
      "write-off",
    );
  });

  it("keeps the row read-only for a member outside the pair", () => {
    expect(
      resolveGroupDebtAction(buildDebt(), "observer", [
        "observer",
        "debtor",
        "creditor",
      ]),
    ).toBe("none");
  });

  it("keeps the row read-only when the viewer is not a member", () => {
    expect(
      resolveGroupDebtAction(buildDebt(), "debtor", ["creditor", "observer"]),
    ).toBe("none");
  });

  it("keeps the row read-only for a malformed pair or amount", () => {
    expect(
      resolveGroupDebtAction(
        buildDebt({ fromUserId: "debtor", toUserId: "debtor" }),
        "debtor",
        ["debtor"],
      ),
    ).toBe("none");
    expect(
      resolveGroupDebtAction(buildDebt({ amountCents: 0 }), "debtor", [
        "debtor",
      ]),
    ).toBe("none");
    expect(resolveGroupDebtAction(buildDebt(), "", ["debtor"])).toBe("none");
  });
});

describe("getGroupDebtCounterpartyUid", () => {
  it("returns the other side for either party", () => {
    const debt = buildDebt();

    expect(getGroupDebtCounterpartyUid(debt, "debtor")).toBe("creditor");
    expect(getGroupDebtCounterpartyUid(debt, "creditor")).toBe("debtor");
  });

  it("returns null for an observer or an empty viewer", () => {
    const debt = buildDebt();

    expect(getGroupDebtCounterpartyUid(debt, "observer")).toBeNull();
    expect(getGroupDebtCounterpartyUid(debt, "  ")).toBeNull();
  });
});
