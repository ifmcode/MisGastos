import { afterAll, beforeAll, beforeEach, expect, test } from "@jest/globals";
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { createRulesEnvironment } from "./helpers";
import {
  UPDATED_AT,
  seedDeletionFixtures,
  settlementDocument,
} from "./ticket-087.fixtures";

let environment: RulesTestEnvironment;

function dbFor(uid: string) {
  return environment.authenticatedContext(uid, {
    email: `${uid}@example.test`,
  }).firestore();
}

beforeAll(async () => {
  environment = await createRulesEnvironment();
});

beforeEach(async () => {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    await seedDeletionFixtures(context.firestore());
  });
});

afterAll(async () => {
  await environment.cleanup();
});

test("1:1 write-off is allowed when the counterparty has no public profile", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    setDoc(doc(db, "settlements/write-off-ok"), settlementDocument()),
  );
});

test("1:1 write-off is denied against a live counterparty profile", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "settlements/write-off-live"),
      settlementDocument({
        participantIds: ["u1", "u4"],
        pairId: "u1__u4",
        fromUserId: "u4",
      }),
    ),
  );
});

test("1:1 write-off is denied with a receiver link", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "settlements/write-off-linked"),
      settlementDocument({
        receiverWalletId: "wallet-1",
        receiverCategoryId: "category-1",
        receiverTransactionId: "transaction-1",
      }),
    ),
  );
});

test("1:1 write-off is denied when createdBy is another user", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "settlements/write-off-foreign"),
      settlementDocument({ createdBy: "u3" }),
    ),
  );
});

test("1:1 normal settlement create stays allowed with a live profile and friendship", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    setDoc(
      doc(db, "settlements/normal-live"),
      settlementDocument({
        participantIds: ["u1", "u4"],
        pairId: "u1__u4",
        fromUserId: "u1",
        toUserId: "u4",
        writeOff: false,
      }),
    ),
  );
});

test("an update that changes writeOff is denied", async () => {
  const db = dbFor("u1");

  await assertFails(
    updateDoc(doc(db, "settlements/active-settlement"), {
      writeOff: true,
      updatedAt: UPDATED_AT,
      revision: 1,
    }),
  );
});

test("a legacy settlement without writeOff can be updated without touching it", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    updateDoc(doc(db, "settlements/legacy-settlement"), {
      note: "Nota actualizada",
      updatedAt: UPDATED_AT,
      revision: 1,
    }),
  );

  const snapshot = await assertSucceeds(
    getDoc(doc(db, "settlements/legacy-settlement")),
  );
  expect(snapshot.exists()).toBe(true);
  expect(snapshot.data() ?? {}).not.toHaveProperty("writeOff");
});

test("a non-boolean writeOff is denied", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "settlements/write-off-invalid"),
      settlementDocument({ writeOff: "true" }),
    ),
  );
});
