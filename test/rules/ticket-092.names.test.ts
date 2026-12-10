import { afterAll, beforeAll, beforeEach, test } from "@jest/globals";
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, setDoc, updateDoc, writeBatch } from "firebase/firestore";

import { createRulesEnvironment } from "./helpers";
import { UPDATED_AT } from "./ticket-087.fixtures";
import {
  CAPPED_GROUP_NAMES,
  FRIENDSHIP_ID,
  GROUP_CREATE,
  GROUP_JOIN,
  GROUP_JOIN_REQUEST,
  GROUP_OWN_NAME,
  groupDocument,
  seedRetainedNameFixtures,
} from "./ticket-092.fixtures";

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
    await seedRetainedNameFixtures(context.firestore());
  });
});

afterAll(async () => {
  await environment.cleanup();
});

test("a member updates their own retained friendship name", async () => {
  await assertSucceeds(
    updateDoc(doc(dbFor("u1"), `friendships/${FRIENDSHIP_ID}`), {
      requesterName: "Uno nuevo",
      updatedAt: UPDATED_AT,
    }),
  );
});

test("a member cannot rewrite the other member's retained name", async () => {
  await assertFails(
    updateDoc(doc(dbFor("u1"), `friendships/${FRIENDSHIP_ID}`), {
      recipientName: "Suplantado",
      updatedAt: UPDATED_AT,
    }),
  );
});

test("a friendship cannot change its pair identity", async () => {
  await assertFails(
    updateDoc(doc(dbFor("u1"), `friendships/${FRIENDSHIP_ID}`), {
      memberIds: ["u1", "u3"],
      updatedAt: UPDATED_AT,
    }),
  );
});

test("the accept cannot invent the requester name", async () => {
  await assertFails(
    setDoc(doc(dbFor("u3"), "friendships/u1__u3"), {
      memberIds: ["u1", "u3"],
      requesterId: "u1",
      recipientId: "u3",
      requesterName: "Inventado",
      recipientName: "User u3",
      createdAt: UPDATED_AT,
    }),
  );
});

test("the accept cannot invent the recipient name either", async () => {
  await assertFails(
    setDoc(doc(dbFor("u3"), "friendships/u1__u3"), {
      memberIds: ["u1", "u3"],
      requesterId: "u1",
      recipientId: "u3",
      requesterName: "User u1",
      recipientName: "Inventado",
      createdAt: UPDATED_AT,
    }),
  );
});

test("the accept writes the real published names on create", async () => {
  await assertSucceeds(
    setDoc(doc(dbFor("u3"), "friendships/u1__u3"), {
      memberIds: ["u1", "u3"],
      requesterId: "u1",
      recipientId: "u3",
      requesterName: "User u1",
      recipientName: "User u3",
      createdAt: UPDATED_AT,
    }),
  );
});

test("a missing profile requires a null snapshot", async () => {
  await assertFails(
    setDoc(doc(dbFor("u4"), "friendships/u1__u4"), {
      memberIds: ["u1", "u4"],
      requesterId: "u1",
      recipientId: "u4",
      requesterName: "User u1",
      recipientName: "Inventado",
      createdAt: UPDATED_AT,
    }),
  );

  await assertSucceeds(
    setDoc(doc(dbFor("u4"), "friendships/u1__u4"), {
      memberIds: ["u1", "u4"],
      requesterId: "u1",
      recipientId: "u4",
      requesterName: "User u1",
      recipientName: null,
      createdAt: UPDATED_AT,
    }),
  );
});

test("a live profile without a name requires a null snapshot", async () => {
  await assertFails(
    setDoc(doc(dbFor("u5"), "friendships/u1__u5"), {
      memberIds: ["u1", "u5"],
      requesterId: "u1",
      recipientId: "u5",
      requesterName: "User u1",
      recipientName: "Inventado",
      createdAt: UPDATED_AT,
    }),
  );

  await assertSucceeds(
    setDoc(doc(dbFor("u5"), "friendships/u1__u5"), {
      memberIds: ["u1", "u5"],
      requesterId: "u1",
      recipientId: "u5",
      requesterName: "User u1",
      recipientName: null,
      createdAt: UPDATED_AT,
    }),
  );
});

test("a member writes only their own group name key", async () => {
  await assertSucceeds(
    updateDoc(doc(dbFor("u2"), `groups/${GROUP_OWN_NAME}`), {
      memberNames: { u1: "Uno", u2: "Dos" },
      updatedAt: UPDATED_AT,
    }),
  );
});

test("a member cannot rewrite another group name key", async () => {
  await assertFails(
    updateDoc(doc(dbFor("u2"), `groups/${GROUP_OWN_NAME}`), {
      memberNames: { u1: "Suplantado", u2: "Dos" },
      updatedAt: UPDATED_AT,
    }),
  );
});

test("the retained-name map cannot exceed its 50-entry cap", async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      doc(context.firestore(), "groups/u1__capped"),
      groupDocument({ memberIds: ["u1", "u2"], memberNames: CAPPED_GROUP_NAMES }),
    );
  });

  await assertFails(
    updateDoc(doc(dbFor("u2"), "groups/u1__capped"), {
      memberNames: { ...CAPPED_GROUP_NAMES, u2: "Dos" },
      updatedAt: UPDATED_AT,
    }),
  );
});

test("a member can still refresh their own name with a full map", async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      doc(context.firestore(), "groups/u1__capped"),
      groupDocument({ memberIds: ["u1", "u2"], memberNames: CAPPED_GROUP_NAMES }),
    );
  });

  await assertSucceeds(
    updateDoc(doc(dbFor("u1"), "groups/u1__capped"), {
      memberNames: { ...CAPPED_GROUP_NAMES, u1: "Uno nuevo" },
      updatedAt: UPDATED_AT,
    }),
  );
});

test("the owner creates a group with only their own retained name", async () => {
  await assertSucceeds(
    setDoc(
      doc(dbFor("u1"), `groups/${GROUP_CREATE}`),
      groupDocument({ memberIds: ["u1"], memberNames: { u1: "Uno" } }),
    ),
  );

  await assertFails(
    setDoc(
      doc(dbFor("u1"), "groups/u1__created-foreign"),
      groupDocument({ memberIds: ["u1"], memberNames: { u2: "Dos" } }),
    ),
  );
});

test("an invitee joins and writes only their own name", async () => {
  const db = dbFor("u2");
  const batch = writeBatch(db);

  batch.update(doc(db, `groupInvitations/${GROUP_JOIN}__u2`), {
    status: "accepted",
    updatedAt: UPDATED_AT,
  });
  batch.update(doc(db, `groups/${GROUP_JOIN}`), {
    memberIds: ["u1", "u2"],
    memberNames: { u1: "Uno", u2: "Dos" },
    updatedAt: UPDATED_AT,
  });

  await assertSucceeds(batch.commit());
});

test("an invitee cannot smuggle another name during the join", async () => {
  const db = dbFor("u2");
  const batch = writeBatch(db);

  batch.update(doc(db, `groupInvitations/${GROUP_JOIN}__u2`), {
    status: "accepted",
    updatedAt: UPDATED_AT,
  });
  batch.update(doc(db, `groups/${GROUP_JOIN}`), {
    memberIds: ["u1", "u2"],
    memberNames: { u1: "Suplantado", u2: "Dos" },
    updatedAt: UPDATED_AT,
  });

  await assertFails(batch.commit());
});

test("the owner accepting a join snapshots the requester name", async () => {
  const db = dbFor("u1");
  const batch = writeBatch(db);

  batch.update(doc(db, `groupJoinRequests/${GROUP_JOIN_REQUEST}__u2`), {
    status: "accepted",
    updatedAt: UPDATED_AT,
  });
  batch.update(doc(db, `groups/${GROUP_JOIN_REQUEST}`), {
    memberIds: ["u1", "u2"],
    memberNames: { u1: "Uno", u2: "Dos" },
    updatedAt: UPDATED_AT,
  });

  await assertSucceeds(batch.commit());
});

test("another member cannot erase a retained activity name", async () => {
  await assertFails(
    updateDoc(doc(dbFor("u1"), `groups/${GROUP_OWN_NAME}/activity/event-name`), {
      targetName: null,
    }),
  );

  await assertSucceeds(
    updateDoc(doc(dbFor("u2"), `groups/${GROUP_OWN_NAME}/activity/event-name`), {
      targetName: null,
    }),
  );
});
