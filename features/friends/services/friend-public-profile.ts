import type { IFriendsRepository } from "../repositories/friends.repository";
import { validatePublicProfileInput } from "../schemas/friend.schema";
import type { PublicProfile, PublicProfileInput } from "../types/friend.types";
import { FriendValidationError } from "./friend.errors";
import { syncPublishedNames } from "./friend-profile-sync";
import type { IProfileNameSyncPort } from "./profile-name-sync.port";

/**
 * Profile publication plus the TICKET-092 name refresh. The sync is best effort
 * and never turns a successful publish into a failure.
 */
export async function ensurePublicProfileWithSync(
  repository: IFriendsRepository,
  profileNames: IProfileNameSyncPort | null,
  input: PublicProfileInput,
): Promise<PublicProfile> {
  const validation = validatePublicProfileInput(input);
  if (!validation.ok) throw new FriendValidationError(validation.error);

  const profile = await repository.ensurePublicProfile(validation.value);
  await syncPublishedNames(repository, profileNames, profile);

  return profile;
}

/** Public name of one actor; a blank uid returns null without a read. */
export function getPublicProfileFor(
  repository: IFriendsRepository,
  uid: string,
): Promise<PublicProfile | null> {
  const target = typeof uid === "string" ? uid.trim() : "";
  if (target.length === 0) return Promise.resolve(null);

  return repository.getPublicProfile(target);
}

/** Batch identity resolution; blank and repeated uids never reach Firestore. */
export function getPublicProfilesFor(
  repository: IFriendsRepository,
  uids: readonly string[],
): Promise<PublicProfile[]> {
  const targets = [...new Set(uids.map((uid) => uid.trim()))].filter(
    (uid) => uid.length > 0,
  );
  if (targets.length === 0) return Promise.resolve([]);

  return repository.getPublicProfiles(targets);
}
