import type { Friend } from "@/features/friends/types/friend.types";
import {
  getFriendDisplayName,
  isMissingFriendProfile,
} from "@/features/friends/utils/friend-display";

/**
 * Name of one participant. Removed or unknown friends fall back to the
 * caller-provided label so a stale expense never renders an empty row. A deleted
 * profile resolves to `deletedLabel` when the caller provides one, so the raw
 * pseudonymous uid is never shown.
 */
export function getSharedExpenseParticipantName(
  friends: readonly Friend[],
  uid: string,
  fallback: string,
  deletedLabel?: string,
): string {
  const friend = friends.find((item) => item.uid === uid);
  if (!friend) return fallback;

  if (deletedLabel && isMissingFriendProfile(friend)) return deletedLabel;

  return getFriendDisplayName(friend);
}
