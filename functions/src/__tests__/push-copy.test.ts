import { describe, expect, it, jest } from "@jest/globals";

import { buildPushBody, formatPushAmount } from "../push-copy";

describe("formatPushAmount", () => {
  it("formats cents in the locale of the token", () => {
    expect(formatPushAmount(2550, "EUR", "es")).toContain("25,50");
    expect(formatPushAmount(2550, "EUR", "en")).toContain("25.50");
  });

  it("formats a different currency", () => {
    expect(formatPushAmount(100000, "USD", "en")).toContain("1,000.00");
  });

  it("rejects a missing, non-numeric or non-positive amount", () => {
    expect(formatPushAmount(undefined, "EUR", "es")).toBeNull();
    expect(formatPushAmount("2550", "EUR", "es")).toBeNull();
    expect(formatPushAmount(0, "EUR", "es")).toBeNull();
    expect(formatPushAmount(-5, "EUR", "es")).toBeNull();
    expect(formatPushAmount(Number.NaN, "EUR", "es")).toBeNull();
  });

  it("falls back to the default currency when the code is unusable", () => {
    expect(formatPushAmount(1000, "euro", "en")).toContain("10.00");
    expect(formatPushAmount(1000, 42, "en")).toContain("10.00");
  });

  it("degrades to a plain number when Intl rejects the currency", () => {
    const spy = jest
      .spyOn(Intl, "NumberFormat")
      .mockImplementation((): never => {
        throw new RangeError("invalid currency");
      });

    try {
      expect(formatPushAmount(1234, "EUR", "en")).toBe("12.34 EUR");
    } finally {
      spy.mockRestore();
    }
  });
});

describe("buildPushBody", () => {
  const payload = { amountCents: 2550, currency: "EUR", friendUid: "actor-1" };

  it("localizes an amount event in both locales", () => {
    expect(buildPushBody("settlement-created", payload, "es")).toContain(
      "25,50",
    );
    expect(buildPushBody("settlement-created", payload, "en")).toContain(
      "25.50",
    );
  });

  it("localizes an amount-less event", () => {
    expect(buildPushBody("group-join-accepted", payload, "es")).toBe(
      "Tu solicitud para unirte a un grupo fue aceptada.",
    );
    expect(buildPushBody("group-join-rejected", payload, "en")).toBe(
      "Your request to join a group was rejected.",
    );
  });

  it("falls back to a generic line for an unknown type", () => {
    expect(buildPushBody("other", payload, "es")).toBe(
      "Tienes una nueva notificación.",
    );
    expect(buildPushBody(42, payload, "en")).toBe(
      "You have a new notification.",
    );
  });

  it("falls back when an amount event carries no amount", () => {
    expect(buildPushBody("settlement-updated", {}, "es")).toBe(
      "Tienes una nueva notificación.",
    );
  });

  it("never renders names, concept or notes", () => {
    const body = buildPushBody(
      "settlement-deleted",
      {
        amountCents: 500,
        currency: "EUR",
        friendUid: "Ada",
        description: "Dinner",
        note: "private",
      },
      "en",
    );

    expect(body).toContain("5.00");
    expect(body).not.toContain("Ada");
    expect(body).not.toContain("Dinner");
    expect(body).not.toContain("private");
  });
});
