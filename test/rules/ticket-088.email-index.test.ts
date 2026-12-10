import { afterAll, beforeAll, beforeEach, expect, test } from "@jest/globals";
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { createRulesEnvironment } from "./helpers";

let environment: RulesTestEnvironment;

const CREATED_AT = "2026-12-09T10:00:00.000Z";
const UPDATED_AT = "2026-12-09T11:00:00.000Z";
const SECOND_UPDATED_AT = "2026-12-09T12:00:00.000Z";

function dbFor(uid: string) {
  return environment.authenticatedContext(uid, {
    email: `${uid}@example.test`,
  }).firestore();
}

function profileDocument(uid: string) {
  return {
    uid,
    displayName: `User ${uid}`,
    email: `${uid}@example.test`,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
  };
}

function indexDocument(uid: string) {
  return {
    uid,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
  };
}

beforeAll(async () => {
  environment = await createRulesEnvironment();
});

beforeEach(async () => {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "publicProfiles/u1"), profileDocument("u1"));
    await setDoc(doc(db, "publicProfiles/u2"), profileDocument("u2"));
    await setDoc(
      doc(db, "emailIndex/u1@example.test"),
      indexDocument("u1"),
    );
  });
});

afterAll(async () => {
  await environment.cleanup();
});

test("a signed-in user can get an email index document", async () => {
  const snapshot = await assertSucceeds(
    getDoc(doc(dbFor("u2"), "emailIndex/u1@example.test")),
  );

  expect(snapshot.exists()).toBe(true);
  expect(snapshot.data()).toEqual(indexDocument("u1"));
});

test("an anonymous user cannot get an email index document", async () => {
  const db = environment.unauthenticatedContext().firestore();

  await assertFails(getDoc(doc(db, "emailIndex/u1@example.test")));
});

test("neither emailIndex nor publicProfiles can be listed", async () => {
  const db = dbFor("u1");

  await assertFails(getDocs(collection(db, "emailIndex")));
  await assertFails(getDocs(collection(db, "publicProfiles")));
});

test("a user can create their own email index document", async () => {
  const db = dbFor("u3");

  await assertSucceeds(
    setDoc(doc(db, "emailIndex/u3@example.test"), indexDocument("u3")),
  );
});

test("a user cannot create an index for another email or uid", async () => {
  const db = dbFor("u3");

  await assertFails(
    setDoc(doc(db, "emailIndex/u4@example.test"), indexDocument("u3")),
  );
  await assertFails(
    setDoc(doc(db, "emailIndex/u3@example.test"), indexDocument("u4")),
  );
});

test("a user can refresh their own email index", async () => {
  const db = dbFor("u1");

  await assertSucceeds(
    updateDoc(doc(db, "emailIndex/u1@example.test"), {
      uid: "u1",
      updatedAt: SECOND_UPDATED_AT,
    }),
  );
});

test("a user cannot update someone else's email index", async () => {
  const db = dbFor("u2");

  await assertFails(
    updateDoc(doc(db, "emailIndex/u1@example.test"), {
      updatedAt: SECOND_UPDATED_AT,
    }),
  );
});

test("a user can delete their own email index", async () => {
  const db = dbFor("u1");

  await assertSucceeds(deleteDoc(doc(db, "emailIndex/u1@example.test")));
});

test("a user cannot delete someone else's email index", async () => {
  const db = dbFor("u2");

  await assertFails(deleteDoc(doc(db, "emailIndex/u1@example.test")));
});

test("deleting a missing email index is an idempotent no-op", async () => {
  const db = dbFor("u4");

  await assertSucceeds(deleteDoc(doc(db, "emailIndex/u4@example.test")));
});

test("a user cannot delete someone else's public profile", async () => {
  const db = dbFor("u2");

  await assertFails(deleteDoc(doc(db, "publicProfiles/u1")));
});

test("deleting a missing public profile is an idempotent no-op", async () => {
  const db = dbFor("u4");

  await assertSucceeds(deleteDoc(doc(db, "publicProfiles/u4")));
});

test("a user cannot rewrite the creation stamp of their index", async () => {
  const db = dbFor("u1");

  await assertFails(
    updateDoc(doc(db, "emailIndex/u1@example.test"), {
      createdAt: SECOND_UPDATED_AT,
    }),
  );
});

test("a user cannot repoint their index at another uid", async () => {
  const db = dbFor("u1");

  await assertFails(
    updateDoc(doc(db, "emailIndex/u1@example.test"), {
      uid: "u2",
      updatedAt: SECOND_UPDATED_AT,
    }),
  );
});

test("a user cannot add an extra field to their index", async () => {
  const db = dbFor("u3");

  await assertFails(
    setDoc(doc(db, "emailIndex/u3@example.test"), {
      ...indexDocument("u3"),
      email: "u3@example.test",
    }),
  );
});

test("a user can create and update their own public profile", async () => {
  const db = dbFor("u3");

  await assertSucceeds(
    setDoc(doc(db, "publicProfiles/u3"), profileDocument("u3")),
  );
  await assertSucceeds(
    updateDoc(doc(db, "publicProfiles/u3"), {
      displayName: "Renamed",
      updatedAt: SECOND_UPDATED_AT,
    }),
  );
});

test("an anonymous user cannot get a public profile", async () => {
  const db = environment.unauthenticatedContext().firestore();

  await assertFails(getDoc(doc(db, "publicProfiles/u1")));
});

test("a signed-in user can still get a public profile by uid", async () => {
  const snapshot = await assertSucceeds(
    getDoc(doc(dbFor("u2"), "publicProfiles/u1")),
  );

  expect(snapshot.data()).toEqual(profileDocument("u1"));
});
