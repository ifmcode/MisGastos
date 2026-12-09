import type { Friend } from "../types/friend.types";
import {
  toFriendDetailBalanceLine,
  type FriendDetailBalanceLine,
} from "./friend-detail";
import { isMissingFriendProfile } from "./friend-display";

/**
 * TICKET-087: debts of a pair whose public profile is gone. Only the missing
 * profile makes the debt orphaned, and every currency keeps its own line so the
 * write-off is never summed across currencies. A zero net is already settled.
 */
export function getFriendOrphanDebtLines(
  friend: Friend,
): FriendDetailBalanceLine[] {
  if (!isMissingFriendProfile(friend)) return [];

  return friend.balances
    .filter((balance) => balance.netBalanceCents !== 0)
    .map(toFriendDetailBalanceLine);
}

/** True when the friend account was deleted and the pair still owes something. */
export function hasFriendOrphanDebt(friend: Friend): boolean {
  return getFriendOrphanDebtLines(friend).length > 0;
}
