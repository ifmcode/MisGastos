import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";

import type { PublicProfile, PublicProfileInput } from "../types/friend.types";
import { mapPublicProfileDocument } from "./friends.mapper";

export const PUBLIC_PROFILES_COLLECTION = "publicProfiles";
export const EMAIL_INDEX_COLLECTION = "emailIndex";

export async function getPublicProfileOperation(
  uid: string,
): Promise<PublicProfile | null> {
  const snapshot = await getDoc(doc(db, PUBLIC_PROFILES_COLLECTION, uid));
  if (!snapshot.exists()) return null;

  return mapPublicProfileDocument(
    uid,
    snapshot.data() as Record<string, unknown>,
  );
}

/**
 * Exact normalized email lookup (TICKET-088): `emailIndex/{email}` holds only the
 * uid, then the profile is read by id. A missing index, a malformed uid, a
 * missing profile and a stale index whose profile email no longer matches all
 * resolve to `null`, so the caller cannot tell which part was missing. Listing
 * `publicProfiles` is denied by the rules.
 */
export async function findPublicProfileByEmailOperation(
  email: string,
): Promise<PublicProfile | null> {
  const normalized = email.trim().toLowerCase();
  const snapshot = await getDoc(doc(db, EMAIL_INDEX_COLLECTION, normalized));
  if (!snapshot.exists()) return null;

  const { uid } = snapshot.data() as Record<string, unknown>;
  if (typeof uid !== "string" || uid.length === 0) return null;

  const profile = await getPublicProfileOperation(uid);
  // A residual index (email changed outside the app) must not return a profile
  // that no longer uses the queried address. The `email` is a plain field of the
  // profile, so its rules contract is only validated at write time.
  if (!profile || profile.email !== normalized) return null;

  return profile;
}

/**
 * Resolves list rows with one `getDoc` per uid. A `in` query would cap the
 * batch at ten ids and the friends list is small, so no index is required.
 */
export async function getPublicProfilesOperation(
  uids: readonly string[],
): Promise<PublicProfile[]> {
  const snapshots = await Promise.all(
    uids.map((uid) => getPublicProfileOperation(uid)),
  );

  return snapshots.filter((profile): profile is PublicProfile => !!profile);
}

/**
 * Keeps `emailIndex/{email}` in sync with the profile, reusing its `now` so both
 * documents share the timestamp. The index lives under the email, not the uid.
 * A failure rejects the whole publish; the sync hook retries it.
 */
async function upsertEmailIndexOperation(
  input: PublicProfileInput,
  now: string,
): Promise<void> {
  const reference = doc(db, EMAIL_INDEX_COLLECTION, input.email);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) {
    await updateDoc(reference, { uid: input.uid, updatedAt: now });
    return;
  }

  await setDoc(reference, { uid: input.uid, createdAt: now, updatedAt: now });
}

export async function ensurePublicProfileOperation(
  input: PublicProfileInput,
): Promise<PublicProfile> {
  const now = new Date().toISOString();
  const reference = doc(db, PUBLIC_PROFILES_COLLECTION, input.uid);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) {
    const update = {
      displayName: input.displayName,
      email: input.email,
      updatedAt: now,
    };

    await updateDoc(reference, update);
    await upsertEmailIndexOperation(input, now);

    return mapPublicProfileDocument(input.uid, {
      ...(snapshot.data() as Record<string, unknown>),
      ...update,
    });
  }

  const data = {
    uid: input.uid,
    displayName: input.displayName,
    email: input.email,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(reference, data);
  await upsertEmailIndexOperation(input, now);

  return mapPublicProfileDocument(input.uid, data);
}
