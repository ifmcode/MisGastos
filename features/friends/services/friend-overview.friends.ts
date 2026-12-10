import type {
  Friend,
  FriendLedgerEntry,
  FriendProfile,
  Friendship,
} from "../types/friend.types";
import { calculateFriendBalances } from "../utils/friend-balance";
import {
  getFriendDisplayLabel,
  isMissingFriendProfile,
} from "../utils/friend-display";
import { getOtherMemberId } from "../utils/friend-pair";

/**
 * Fixed collation so the order of the friends list does not depend on the
 * device locale. A deleted profile sorts by its retained name (TICKET-092) and
 * an empty label falls back to the uid tie-breaker, so the order stays fully
 * deterministic.
 */
export function compareFriends(left: Friend, right: Friend): number {
  const byName = getFriendDisplayLabel(
    left,
    "",
    left.preservedName,
  ).localeCompare(getFriendDisplayLabel(right, "", right.preservedName), "en", {
    sensitivity: "base",
  });
  if (byName !== 0) return byName;

  return left.uid.localeCompare(right.uid);
}

/** TICKET-092: the name this friendship captured for the given member. */
function getFriendshipName(friendship: Friendship, uid: string): string | null {
  if (friendship.requesterId === uid) return friendship.requesterName;
  if (friendship.recipientId === uid) return friendship.recipientName;

  return null;
}

export function buildFriends(
  viewerUid: string,
  friendships: readonly Friendship[],
  ledgerEntries: readonly FriendLedgerEntry[],
  profileById: ReadonlyMap<string, FriendProfile>,
): Friend[] {
  const friends = new Map<string, Friend>();

  for (const friendship of friendships) {
    const uid = getOtherMemberId(friendship.memberIds, viewerUid);
    if (!uid || friends.has(uid)) continue;

    const profile = profileById.get(uid) ?? { uid, displayName: null, email: "" };
    const deleted = isMissingFriendProfile(profile);

    friends.set(uid, {
      uid,
      displayName: profile.displayName,
      email: profile.email,
      balances: calculateFriendBalances(ledgerEntries, viewerUid, uid),
      deleted,
      preservedName: deleted ? getFriendshipName(friendship, uid) : null,
      since: friendship.createdAt,
    });
  }

  return Array.from(friends.values()).sort(compareFriends);
}
