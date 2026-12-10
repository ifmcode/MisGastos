import type { IFriendsRepository } from "../repositories/friends.repository";
import type { PublicProfile } from "../types/friend.types";
import type { IProfileNameSyncPort } from "./profile-name-sync.port";

/**
 * TICKET-092: propagate the just-published display name into the friendship and
 * group snapshots. Both writes are best effort: the profile publish already
 * succeeded, so a failure is retried by the next profile sync and never reaches
 * the caller.
 */
export async function syncPublishedNames(
  repository: IFriendsRepository,
  profileNames: IProfileNameSyncPort | null,
  profile: PublicProfile,
): Promise<void> {
  const tasks = [repository.syncFriendshipNames(profile.uid, profile.displayName)];

  if (profileNames) {
    tasks.push(profileNames.syncMemberNames(profile.uid, profile.displayName));
  }

  await Promise.allSettled(tasks);
}
