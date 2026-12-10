import { afterAll, beforeAll, beforeEach, test } from "@jest/globals";
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, setDoc, updateDoc } from "firebase/firestore";

import { createRulesEnvironment } from "./helpers";
import {
  groupInvitationDocument,
  seedDeletedAccountFixtures,
  sharedExpenseDocument,
} from "./ticket-091.fixtures";
import { UPDATED_AT, settlementDocument } from "./ticket-087.fixtures";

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
    await seedDeletedAccountFixtures(context.firestore());
  });
});

afterAll(async () => {
  await environment.cleanup();
});

test("a shared expense with a live counterparty is allowed", async () => {
  await assertSucceeds(
    setDoc(
      doc(dbFor("u1"), "sharedExpenses/expense-live"),
      sharedExpenseDocument("u1", "u2"),
    ),
  );
});

test("a shared expense with a deleted counterparty is denied", async () => {
  await assertFails(
    setDoc(
      doc(dbFor("u1"), "sharedExpenses/expense-deleted"),
      sharedExpenseDocument("u1", "u3"),
    ),
  );
});

test("a historical shared expense can still be soft-deleted", async () => {
  await assertSucceeds(
    updateDoc(doc(dbFor("u1"), "sharedExpenses/historic-u1-u3"), {
      deletedAt: UPDATED_AT,
      updatedAt: UPDATED_AT,
      revision: 1,
    }),
  );
});

test("an orphan settlement (writeOff: false) with a deleted counterparty is allowed", async () => {
  await assertSucceeds(
    setDoc(
      doc(dbFor("u1"), "settlements/orphan-payment"),
      settlementDocument({
        participantIds: ["u1", "u3"],
        pairId: "u1__u3",
        fromUserId: "u3",
        toUserId: "u1",
        writeOff: false,
      }),
    ),
  );
});

test("the opposite orphan direction is allowed when the deleted account is the creditor", async () => {
  await assertSucceeds(
    setDoc(
      doc(dbFor("u1"), "settlements/orphan-payment-reverse"),
      settlementDocument({
        participantIds: ["u1", "u3"],
        pairId: "u1__u3",
        fromUserId: "u1",
        toUserId: "u3",
        receiverWalletId: null,
        receiverCategoryId: null,
        receiverTransactionId: null,
        writeOff: false,
        createdBy: "u1",
      }),
    ),
  );
});

// ACCEPTED GAP (TICKET-091): the `groupInvitations` create rule already spends
// one friendship read per invitation. A full batch is 19 creates, so adding a
// `publicProfiles` read per invitation would exceed the rules document-read
// budget. The service and the picker reject a deleted invitee, but a
// hand-crafted invitation can still be written. This test documents the gap.
test("the invitation rule accepts a deleted invitee by design (accepted gap)", async () => {
  await assertSucceeds(
    setDoc(
      doc(dbFor("u1"), "groupInvitations/u1__group-1__u3"),
      groupInvitationDocument(),
    ),
  );
});
