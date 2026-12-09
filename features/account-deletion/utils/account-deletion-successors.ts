import type { Group, GroupMember } from "@/features/groups/types/group.types";

import type { AccountDeletionSuccessors } from "../types/account-deletion.types";

/** A group the viewer owns and shares with at least one other member. */
export function isOwnedSharedGroup(group: Group, uid: string): boolean {
  return group.ownerId === uid && group.memberIds.length > 1;
}

/** Groups that need a successor before the account can be deleted. */
export function getOwnedSharedGroups(
  groups: readonly Group[],
  uid: string,
): Group[] {
  return groups.filter((group) => isOwnedSharedGroup(group, uid));
}

/** Active members other than the owner; the owner can never succeed itself. */
export function getEligibleSuccessors(
  members: readonly GroupMember[],
  ownerId: string,
): GroupMember[] {
  return members.filter(
    (member) => member.uid !== ownerId && member.role !== "owner",
  );
}

/**
 * A chosen successor is valid only while it is a non-blank member of the live
 * group and is not the current owner; a stale choice keeps the action disabled.
 */
export function hasChosenSuccessor(
  group: Group,
  successors: AccountDeletionSuccessors,
): boolean {
  const raw: unknown = successors[group.id];
  if (typeof raw !== "string") return false;

  const successor = raw.trim();
  return (
    successor.length > 0 &&
    successor !== group.ownerId &&
    group.memberIds.includes(successor)
  );
}

/** Every owned shared group already has a valid successor. */
export function areAllSuccessorsChosen(
  groups: readonly Group[],
  successors: AccountDeletionSuccessors,
): boolean {
  return groups.every((group) => hasChosenSuccessor(group, successors));
}
