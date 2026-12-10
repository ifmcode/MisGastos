import type { GroupMember } from "@/features/groups/types/group.types";

export interface GroupMemberNameOptions {
  /** Viewer of the form: their own row always reads with the viewer label. */
  viewerUid: string;
  viewerLabel: string;
  fallback: string;
  /** Label of a member whose account was deleted. */
  deletedMember: string;
  /**
   * TICKET-092: retained names keyed by uid. A deleted current member or a uid
   * that is no longer in `memberIds` resolves its last published name here; the
   * caller still renders the red deleted tag, because this helper returns text.
   */
  preservedNames?: Readonly<Record<string, string>>;
}

/**
 * Display name of a group member. The viewer reads with the viewer label, a
 * deleted account reads its retained name (or the deleted label when none was
 * captured), then the stored display name, then the email and finally a
 * translated fallback, so a member without a profile name never renders a
 * blank row.
 *
 * Note: a uid that is not a member but has a retained name is a former member;
 * this helper cannot know whether the account was deleted or left the group, so
 * it returns the name without inventing a deleted tag.
 */
export function getGroupMemberName(
  members: readonly GroupMember[],
  uid: string,
  options: GroupMemberNameOptions,
): string {
  const id = typeof uid === "string" ? uid.trim() : "";
  if (id.length === 0) return options.fallback;

  if (id === options.viewerUid.trim()) return options.viewerLabel;

  const preserved = options.preservedNames?.[id]?.trim() ?? "";
  const member = members.find((item) => item.uid.trim() === id);

  if (!member) return preserved.length > 0 ? preserved : options.fallback;

  if (member.deleted) {
    return preserved.length > 0 ? preserved : options.deletedMember;
  }

  const displayName = member.displayName?.trim() ?? "";
  if (displayName.length > 0) return displayName;

  const email = member.email?.trim() ?? "";
  return email.length > 0 ? email : options.fallback;
}

/** Member uids in the order the group document lists them, trimmed and unique. */
export function getGroupMemberIds(members: readonly GroupMember[]): string[] {
  const ids: string[] = [];

  for (const member of members) {
    const id = member.uid.trim();
    if (id.length > 0 && !ids.includes(id)) ids.push(id);
  }

  return ids;
}
