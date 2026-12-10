import type { Friend } from "@/features/friends/types/friend.types";
import { getFriendDisplayLabel } from "@/features/friends/utils/friend-display";

/**
 * Name of one participant. Removed or unknown friends fall back to the
 * caller-provided label so a stale expense never renders an empty row. A known
 * friend delegates to `getFriendDisplayLabel`, which resolves a deleted profile
 * to `deletedLabel`: the raw pseudonymous uid is never shown and the row never
 * ends up blank.
 */
export function getSharedExpenseParticipantName(
  friends: readonly Friend[],
  uid: string,
  fallback: string,
  deletedLabel: string,
): string {
  const friend = friends.find((item) => item.uid === uid);
  if (!friend) return fallback;

  return getFriendDisplayLabel(friend, deletedLabel, friend.preservedName);
}
