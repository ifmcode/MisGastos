import { afterAll, beforeAll, beforeEach, expect, test } from "@jest/globals";
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { createRulesEnvironment } from "./helpers";
import {
  GROUP_LEAVE,
  GROUP_MAIN,
  GROUP_TRANSFER,
  UPDATED_AT,
  groupSettlementDocument,
  seedDeletionFixtures,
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

test("a member can read their group", async () => {
  const db = dbFor("u1");

  const snapshot = await assertSucceeds(
    getDoc(doc(db, `groups/${GROUP_MAIN}`)),
  );
  expect(snapshot.exists()).toBe(true);
});

test("group write-off is allowed when the counterparty left and has no profile", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    setDoc(
      doc(db, "groupSettlements/write-off-ok"),
      groupSettlementDocument(),
    ),
  );
});

test("group write-off is denied when the absent counterparty still has a profile", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "groupSettlements/write-off-live"),
      groupSettlementDocument({
        participantIds: ["u1", "u4"],
        pairId: "u1__u4",
        fromUserId: "u4",
      }),
    ),
  );
});

test("group write-off is denied while the counterparty is still a member", async () => {
  const db = dbFor("u1");

  await assertFails(
    setDoc(
      doc(db, "groupSettlements/write-off-member"),
      groupSettlementDocument({
        participantIds: ["u1", "u2"],
        pairId: "u1__u2",
        fromUserId: "u2",
      }),
    ),
  );
});

test("group normal settlement create stays allowed with both members live", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    setDoc(
      doc(db, "groupSettlements/normal-live"),
      groupSettlementDocument({
        participantIds: ["u1", "u2"],
        pairId: "u1__u2",
        fromUserId: "u1",
        toUserId: "u2",
        writeOff: false,
      }),
    ),
  );
});

test("the owner can transfer ownership and reorder memberIds", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    updateDoc(doc(db, `groups/${GROUP_TRANSFER}`), {
      ownerId: "u2",
      memberIds: ["u2", "u1"],
      updatedAt: UPDATED_AT,
    }),
  );
});

test("a non-owner can leave with a non-zero balance", async () => {
  const db = dbFor("u2");

  await assertSucceeds(
    updateDoc(doc(db, `groups/${GROUP_LEAVE}`), {
      memberIds: ["u1"],
      updatedAt: UPDATED_AT,
    }),
  );
});
