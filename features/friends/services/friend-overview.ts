import type {
  FriendRequest,
  FriendRequestItem,
  FriendProfile,
  FriendLedgerEntry,
  Friendship,
  FriendsOverview,
} from "../types/friend.types";
import { isMissingFriendProfile } from "../utils/friend-display";
import { getOtherMemberId } from "../utils/friend-pair";
import { buildFriends } from "./friend-overview.friends";

export { compareFriends } from "./friend-overview.friends";

export interface FriendsOverviewInput {
  viewerUid: string;
  friendships: readonly Friendship[];
  requests: readonly FriendRequest[];
  profiles: readonly FriendProfile[];
  ledgerEntries: readonly FriendLedgerEntry[];
}

const FALLBACK_PROFILE: Omit<FriendProfile, "uid"> = {
  displayName: null,
  email: "",
};

function toProfile(
  uid: string,
  profileById: ReadonlyMap<string, FriendProfile>,
): FriendProfile {
  return profileById.get(uid) ?? { uid, ...FALLBACK_PROFILE };
}

function buildRequestItem(
  viewerUid: string,
  request: FriendRequest,
  profileById: ReadonlyMap<string, FriendProfile>,
): FriendRequestItem | null {
  const uid = getOtherMemberId(request.participantIds, viewerUid);
  if (!uid) return null;
  const profile = toProfile(uid, profileById);

  return {
    requestId: request.id,
    profile,
    deleted: isMissingFriendProfile(profile),
    status: request.status,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    direction: request.requesterId === viewerUid ? "outgoing" : "incoming",
  };
}

function compareRequestItems(
  left: FriendRequestItem,
  right: FriendRequestItem,
): number {
  const byDate = right.createdAt.localeCompare(left.createdAt);
  if (byDate !== 0) return byDate;

  return left.requestId.localeCompare(right.requestId);
}

/** Profile ids needed by the overview: friends plus pending request peers. */
export function collectOverviewProfileIds(
  viewerUid: string,
  friendships: readonly Friendship[],
  requests: readonly FriendRequest[],
): string[] {
  const ids = new Set<string>();

  for (const friendship of friendships) {
    const uid = getOtherMemberId(friendship.memberIds, viewerUid);
    if (uid) ids.add(uid);
  }

  for (const request of requests) {
    if (request.status !== "pending") continue;

    const uid = getOtherMemberId(request.participantIds, viewerUid);
    if (uid) ids.add(uid);
  }

  return Array.from(ids);
}

export function buildFriendsOverview(input: FriendsOverviewInput): FriendsOverview {
  const { viewerUid, friendships, requests, profiles, ledgerEntries } = input;
  const profileById = new Map(profiles.map((profile) => [profile.uid, profile]));

  const items = requests
    .filter((request) => request.status === "pending")
    .map((request) => buildRequestItem(viewerUid, request, profileById))
    .filter((item): item is FriendRequestItem => !!item)
    .sort(compareRequestItems);

  return {
    friends: buildFriends(viewerUid, friendships, ledgerEntries, profileById),
    incoming: items.filter((item) => item.direction === "incoming"),
    outgoing: items.filter((item) => item.direction === "outgoing"),
  };
}
