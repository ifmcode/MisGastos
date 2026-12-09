import type { GroupDebt } from "../types/group-balance.types";
import type { GroupDebtAction } from "../types/group-debt-action.types";

function normalizeUid(value: string): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * TICKET-087: resolves the only action a debt row may expose. The viewer must be
 * a current member and one side of the pair; a live counterparty keeps the
 * normal settlement, while a counterparty no longer in `memberIds` (deleted
 * account) can only be closed with a write-off.
 */
export function resolveGroupDebtAction(
  debt: GroupDebt,
  viewerUid: string,
  memberIds: readonly string[],
): GroupDebtAction {
  const viewer = normalizeUid(viewerUid);
  if (viewer.length === 0 || debt.amountCents <= 0) return "none";

  const members = new Set(memberIds.map(normalizeUid).filter(Boolean));
  if (!members.has(viewer)) return "none";

  const from = normalizeUid(debt.fromUserId);
  const to = normalizeUid(debt.toUserId);
  if (from.length === 0 || to.length === 0 || from === to) return "none";
  if (viewer !== from && viewer !== to) return "none";

  const counterparty = viewer === from ? to : from;
  if (counterparty.length === 0) return "none";

  return members.has(counterparty) ? "settle" : "write-off";
}

/** Other side of the pair for the viewer, or null when they are not a side. */
export function getGroupDebtCounterpartyUid(
  debt: GroupDebt,
  viewerUid: string,
): string | null {
  const viewer = normalizeUid(viewerUid);
  const from = normalizeUid(debt.fromUserId);
  const to = normalizeUid(debt.toUserId);

  if (viewer.length === 0) return null;
  if (from.length === 0 || to.length === 0 || from === to) return null;
  if (viewer === from) return to;
  if (viewer === to) return from;

  return null;
}
