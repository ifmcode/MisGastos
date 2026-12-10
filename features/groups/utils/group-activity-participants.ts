import type { GroupActivity } from "../types/group-activity.types";
import type { GroupMember } from "../types/group.types";

function readText(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Display name of one member: profile name first, then the email, then the
 * caller-provided deleted label when the account was deleted, otherwise `null`.
 * TICKET-092: a uid that is no longer in `memberIds` falls back to the retained
 * name map, so former members keep a name in the timeline. The map cannot prove
 * whether that uid deleted the account, so no deleted tag is inferred here. The
 * viewer is not special-cased; the caller owns the "you" copy.
 */
export function resolveGroupMemberName(
  members: readonly GroupMember[],
  uid: string | null | undefined,
  deletedLabel?: string,
  preservedNames?: Readonly<Record<string, string>>,
): string | null {
  const id = readText(uid);
  if (id.length === 0) return null;

  const member = members.find((item) => readText(item.uid) === id);

  if (!member) {
    const preserved = readText(preservedNames?.[id]);
    return preserved.length > 0 ? preserved : null;
  }

  if (member.deleted) {
    const preserved = readText(preservedNames?.[id]);
    return preserved.length > 0 ? preserved : (deletedLabel ?? null);
  }

  const displayName = readText(member.displayName);
  if (displayName.length > 0) return displayName;

  const email = readText(member.email);
  return email.length > 0 ? email : null;
}

export interface SettlementPairOptions {
  members: readonly GroupMember[];
  viewerUid: string;
  /** Translated "you" label, used when the viewer is one side of the pair. */
  viewerName: string;
  /** Translated fallback for a uid that is no longer a member. */
  unknownMember: string;
  /** Translated label of a member whose account was deleted. */
  deletedMember: string;
  /** TICKET-092 retained names, used for uids no longer in `memberIds`. */
  preservedNames?: Readonly<Record<string, string>>;
}

export interface GroupActivitySettlementPair {
  fromName: string | null;
  toName: string | null;
}

function resolvePairName(
  uid: string | null,
  { members, viewerUid, viewerName, unknownMember, deletedMember, preservedNames }: SettlementPairOptions,
): string | null {
  const id = readText(uid);
  if (id.length === 0) return null;

  if (id === readText(viewerUid)) return viewerName;

  return (
    resolveGroupMemberName(members, id, deletedMember, preservedNames) ??
    unknownMember
  );
}

/**
 * Who paid whom on a settlement event (`fromUserId` pays `toUserId`). Every
 * other type returns a null pair, so the row never shows a settlement line on
 * expenses or membership changes.
 */
export function resolveGroupActivitySettlementPair(
  activity: GroupActivity,
  options: SettlementPairOptions,
): GroupActivitySettlementPair {
  if (!activity.type.startsWith("settlement-")) {
    return { fromName: null, toName: null };
  }

  return {
    fromName: resolvePairName(activity.fromUserId, options),
    toName: resolvePairName(activity.toUserId, options),
  };
}
