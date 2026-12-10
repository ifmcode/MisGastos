import type { FriendRelation } from "../types/friend.types";

export interface FriendDisplaySource {
  uid: string;
  displayName: string | null;
  email: string;
}

/**
 * Name shown for a friend, a request peer or a search hit. Public profiles store
 * the normalized email, so it is the reliable fallback when the account has no
 * display name yet. The uid is never a label: it is only a pseudonymous id and
 * a deterministic tie-breaker for ordering, so a missing profile resolves to an
 * empty string and the caller picks the deleted-account copy. A live profile
 * with neither name nor email also resolves to `""`: the caller decides the
 * fallback copy.
 */
export function getFriendDisplayName(source: FriendDisplaySource): string {
  const displayName = source.displayName?.trim();
  if (displayName) return displayName;

  const email = source.email.trim();
  if (email) return email;

  return "";
}

/**
 * TICKET-091/TICKET-092: label of a friend, request peer or search hit. A live
 * profile resolves its name or email. When the profile is gone, the retained
 * `preservedName` (TICKET-092) wins if present, otherwise the caller-provided
 * deleted copy does. No React and no i18n here: the caller owns the translated
 * string.
 */
export function getFriendDisplayLabel(
  source: FriendDisplaySource,
  deletedLabel: string,
  preservedName?: string | null,
): string {
  if (!isMissingFriendProfile(source)) return getFriendDisplayName(source);

  const preserved = preservedName?.trim();

  return preserved ? preserved : deletedLabel;
}

/**
 * True when the public projection is gone (the account was deleted). The UIs
 * render "Usuario eliminado" instead of the raw uid; the uid is only a
 * pseudonymous reference kept by the retained friendship.
 */
export function isMissingFriendProfile(
  source: Pick<FriendDisplaySource, "displayName" | "email">,
): boolean {
  return !source.displayName?.trim() && source.email.trim().length === 0;
}

/** Copy key describing how the viewer is related to a search hit. */
export type FriendRelationNoteKey =
  | "search.relationOutgoing"
  | "search.relationIncoming"
  | "search.relationFriend"
  | "search.relationSelf";

/** Only relations without an action use a note; `none` renders the button. */
export function getFriendRelationNoteKey(
  relation: Exclude<FriendRelation, "none">,
): FriendRelationNoteKey {
  switch (relation) {
    case "outgoing":
      return "search.relationOutgoing";
    case "incoming":
      return "search.relationIncoming";
    case "friend":
      return "search.relationFriend";
    case "self":
      return "search.relationSelf";
  }
}
