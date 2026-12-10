import type { CurrencyCode } from "@/shared/constants/currencies";

/** Minimal identity shared with other signed-in users. */
export interface FriendProfile {
  uid: string;
  displayName: string | null;
  email: string;
}

/** `publicProfiles/{uid}` document: readable by signed-in users, owner-writable. */
export interface PublicProfile extends FriendProfile {
  createdAt: string;
  updatedAt: string;
}

/**
 * Stored request states. `accepted` is not stored: accepting deletes the
 * request and creates the friendship document instead.
 */
export type FriendRequestStatus = "pending" | "rejected" | "cancelled";

export const FRIEND_REQUEST_STATUSES: readonly FriendRequestStatus[] = [
  "pending",
  "rejected",
  "cancelled",
];

export interface FriendRequest {
  id: string;
  requesterId: string;
  recipientId: string;
  /** Sorted pair, immutable. Its join is also the document id. */
  participantIds: string[];
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Accepted relationship; the single source of truth after an accept.
 * TICKET-092: each member keeps the last visible display name they published,
 * only for the other member of the pair and never the email. Legacy documents
 * map a missing key to `null` and a missing `updatedAt` to `createdAt`.
 */
export interface Friendship {
  id: string;
  memberIds: string[];
  requesterId: string;
  recipientId: string;
  requesterName: string | null;
  recipientName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Friend {
  uid: string;
  displayName: string | null;
  email: string;
  /** Per-currency nets, EUR first. Empty means the pair is settled. */
  balances: FriendBalance[];
  /** True when the public profile is gone (deleted account). */
  deleted: boolean;
  /**
   * TICKET-092: last name captured on the friendship for a deleted account.
   * The live profile always wins; this only feeds the deleted label.
   */
  preservedName: string | null;
  /** Creation date of the friendship. */
  since: string;
}

/** Net balance of one friend in one currency. Positive: the friend owes. */
export interface FriendBalance {
  currency: CurrencyCode;
  netBalanceCents: number;
}

export type FriendRequestDirection = "incoming" | "outgoing";

export interface FriendRequestItem {
  requestId: string;
  profile: FriendProfile;
  /** True when the public profile is gone (deleted account). */
  deleted: boolean;
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
  direction: FriendRequestDirection;
}

export type FriendRelation =
  | "none"
  | "self"
  | "friend"
  | "outgoing"
  | "incoming";

export interface FriendSearchResult {
  profile: PublicProfile;
  relation: FriendRelation;
  /** Pending request id when the relation is `outgoing` or `incoming`. */
  requestId: string | null;
}

export interface FriendsOverview {
  friends: Friend[];
  incoming: FriendRequestItem[];
  outgoing: FriendRequestItem[];
}

/** Append-only ledger entry: `fromUserId` owes `toUserId` `amountCents` of `currency`. */
export interface FriendLedgerEntry {
  id: string;
  fromUserId: string;
  toUserId: string;
  amountCents: number;
  /** Currency of the source record: balances are grouped, never converted. */
  currency: CurrencyCode;
  deletedAt: string | null;
}

/** Input of `ensurePublicProfile`; the service normalizes it before writing. */
export interface PublicProfileInput {
  uid: string;
  displayName: string | null;
  email: string;
}

export interface SendFriendRequestInput {
  requesterId: string;
  recipientId: string;
}

export interface ValidatedFriendRequestPair {
  requesterId: string;
  recipientId: string;
  participantIds: string[];
}

export interface CreateFriendRequestDto {
  id: string;
  requesterId: string;
  recipientId: string;
  participantIds: string[];
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
}

/** Allowed transitions: cancel, reject and re-open to pending. */
export interface FriendRequestUpdate {
  status: FriendRequestStatus;
  requesterId?: string;
  recipientId?: string;
  updatedAt: string;
}
