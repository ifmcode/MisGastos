/**
 * Whitelist of the fields a push may carry. `groupName`, concept and notes live
 * in the inbox document but never travel through the lock screen; `friendUid`
 * is an id (the parent of a nested detail), not a name. A future payload key
 * must be added here on purpose.
 */
const PUSH_PAYLOAD_STRING_KEYS: readonly string[] = [
  "settlementId",
  "expenseId",
  "sharedExpenseId",
  "friendUid",
  "groupId",
  "requestId",
  "invitationId",
  "currency",
];

const PUSH_PAYLOAD_NUMBER_KEYS: readonly string[] = ["amountCents"];
const PUSH_PAYLOAD_BOOLEAN_KEYS: readonly string[] = [
  "isFull",
  "canLinkWallet",
];

/** Whitelisted, type-checked payload of one push. */
export function selectPushPayload(
  payload: Record<string, unknown>,
): Record<string, unknown> {
  const selected: Record<string, unknown> = {};

  for (const key of PUSH_PAYLOAD_STRING_KEYS) {
    const value = payload[key];
    if (typeof value === "string" && value.trim().length > 0) {
      selected[key] = value;
    }
  }

  for (const key of PUSH_PAYLOAD_NUMBER_KEYS) {
    const value = payload[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      selected[key] = value;
    }
  }

  for (const key of PUSH_PAYLOAD_BOOLEAN_KEYS) {
    const value = payload[key];
    if (typeof value === "boolean") selected[key] = value;
  }

  return selected;
}
