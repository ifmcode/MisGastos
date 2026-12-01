import { describe, expect, it } from "@jest/globals";
import type { DocumentReference, Firestore } from "firebase-admin/firestore";

import { claimDelivery } from "../push-marker";

/**
 * Minimal in-memory stand-in of the transaction the marker needs. The admin
 * types are only used as casts; no Firebase runtime is imported by the test.
 */
function createStore(initial: Record<string, unknown> | null) {
  let stored = initial;

  const db = {
    runTransaction: async (
      run: (transaction: {
        get: () => Promise<{
          exists: boolean;
          data: () => Record<string, unknown> | undefined;
        }>;
        set: (
          reference: unknown,
          data: Record<string, unknown>,
          options?: { merge?: boolean },
        ) => void;
      }) => Promise<boolean>,
    ) =>
      run({
        get: async () => ({
          exists: stored !== null,
          data: () => stored ?? undefined,
        }),
        set: (_reference, data, options) => {
          stored = options?.merge
            ? { ...(stored ?? {}), ...data }
            : { ...data };
        },
      }),
  } as unknown as Firestore;

  return {
    db,
    marker: { id: "notification-1" } as unknown as DocumentReference,
    read: () => stored,
  };
}

const context = {
  notificationId: "notification-1",
  userId: "user-b",
  type: "settlement-created",
};

describe("claimDelivery", () => {
  it("claims a fresh notification once", async () => {
    const store = createStore(null);

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      true,
    );
    expect(store.read()).toMatchObject({
      notificationId: "notification-1",
      userId: "user-b",
      status: "sending",
      attempts: 1,
    });
  });

  it("does not claim an event that is already being sent", async () => {
    const store = createStore({
      status: "sending",
      attempts: 1,
      updatedAt: new Date().toISOString(),
    });

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      false,
    );
  });

  it("does not claim an event that was sent", async () => {
    const store = createStore({ status: "sent", attempts: 1 });

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      false,
    );
  });

  it("retries a failed event until the attempt limit", async () => {
    const store = createStore({ status: "failed", attempts: 1 });

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      true,
    );
    expect(store.read()).toMatchObject({ status: "sending", attempts: 2 });

    const exhausted = createStore({ status: "failed", attempts: 5 });
    await expect(
      claimDelivery(exhausted.db, exhausted.marker, context),
    ).resolves.toBe(false);
  });

  it("reclaims a send left stale by a dead instance", async () => {
    const stale = new Date(Date.now() - 11 * 60 * 1000).toISOString();
    const store = createStore({
      status: "sending",
      attempts: 1,
      updatedAt: stale,
    });

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      true,
    );
  });

  it("treats a sending marker without a valid stamp as stale", async () => {
    const store = createStore({ status: "sending", attempts: 1 });

    await expect(claimDelivery(store.db, store.marker, context)).resolves.toBe(
      true,
    );
  });
});
