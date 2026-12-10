import {
  GROUP_DESCRIPTION_MAX_LENGTH,
  GROUP_INVITATION_STATUSES,
  type GroupInvitationStatus,
} from "../types/group.types";
import { normalizeGroupJoinCode } from "../utils/group-join-code";

export function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function readStringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;

  const items: unknown[] = value;
  const list = items.map((item) => readText(item));

  return list.every((item) => item.length > 0) ? list : null;
}

/** TICKET-092 cap, mirrored by `firestore.rules` (`memberNames.size() <= 50`). */
export const GROUP_MEMBER_NAMES_MAX = 50;

/**
 * Retained display-name map. Absent or malformed legacy data maps to `{}` so a
 * group is never dropped; entries without a uid or a name are skipped and the
 * map is capped at 50, the same bound the rules enforce.
 */
export function readMemberNames(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }

  const names: Record<string, string> = {};
  let count = 0;

  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (count >= GROUP_MEMBER_NAMES_MAX) break;

    const uid = readText(key);
    const name = readText(entry);
    if (uid.length === 0 || name.length === 0) continue;

    names[uid] = name;
    count += 1;
  }

  return names;
}

export function readDescription(value: unknown): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;

  const description = value.trim();
  if (description.length > GROUP_DESCRIPTION_MAX_LENGTH) return undefined;

  return description.length > 0 ? description : null;
}

export function readStatus(value: unknown): GroupInvitationStatus | null {
  return GROUP_INVITATION_STATUSES.includes(value as GroupInvitationStatus)
    ? (value as GroupInvitationStatus)
    : null;
}

/**
 * **Simplificar deudas** is on by default: absent or `null` is a group created
 * before TICKET-010, and a malformed value also keeps it on instead of dropping
 * the whole group. Only a stored `false` turns the toggle off.
 */
export function readSimplifyDebts(value: unknown): boolean {
  return typeof value === "boolean" ? value : true;
}

/**
 * Absent/null is a legacy group (no code yet); a present but malformed code
 * maps to null instead of dropping the whole group.
 */
export function readJoinCode(value: unknown): string | null {
  if (value === null || value === undefined) return null;

  return normalizeGroupJoinCode(value) || null;
}
