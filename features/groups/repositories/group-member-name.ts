/** Reads the only field TICKET-092 retains from a public profile. */
export function readProfileDisplayName(
  data: Record<string, unknown> | undefined,
): string | null {
  const value = data?.displayName;
  if (typeof value !== "string") return null;

  const name = value.trim();
  return name.length > 0 ? name : null;
}

/**
 * The next retained-name map with one key set. Returns `null` when the name is
 * blank or already stored, so a write with no visible change never happens.
 */
export function setMemberName(
  names: Readonly<Record<string, string>>,
  uid: string,
  displayName: string | null,
): Record<string, string> | null {
  const viewer = uid.trim();
  const name = displayName?.trim() ?? "";
  if (viewer.length === 0 || name.length === 0) return null;
  if (names[viewer] === name) return null;

  return { ...names, [viewer]: name };
}
