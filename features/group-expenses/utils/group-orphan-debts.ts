import type { GroupBalances, GroupDebt } from "../types/group-balance.types";
import { sortGroupDebts } from "./group-balance-order";
import { resolveGroupDebtAction } from "./group-debt-actions";

/** Stable edge identity used to dedupe the direct and simplified views. */
export function getGroupOrphanDebtKey(debt: GroupDebt): string {
  return [
    debt.currency,
    debt.fromUserId.trim(),
    debt.toUserId.trim(),
  ].join("\u0000");
}

/**
 * TICKET-087 B1: direct debts of the viewer whose counterparty is no longer a
 * member. The always-direct ledger is the input, so the simplified suggestion
 * can neither hide the stored edge nor make the UI close a rerouted pair.
 */
export function getGroupOrphanDebts(
  directDebts: readonly GroupDebt[],
  memberIds: readonly string[],
  viewerUid: string,
): GroupDebt[] {
  return sortGroupDebts(
    directDebts.filter(
      (debt) =>
        resolveGroupDebtAction(debt, viewerUid, memberIds) === "write-off",
    ),
  );
}

/** Normal list without the orphan edges; direct mode already lists them. */
export function excludeGroupOrphanDebts(
  debts: readonly GroupDebt[],
  orphanDebts: readonly GroupDebt[],
): GroupDebt[] {
  const orphanKeys = new Set(orphanDebts.map(getGroupOrphanDebtKey));

  return debts.filter((debt) => !orphanKeys.has(getGroupOrphanDebtKey(debt)));
}

export interface GroupSettlementDebtLists {
  debts: GroupDebt[];
  orphanDebts: GroupDebt[];
}

/** Both lists of the select step, derived together so they never overlap. */
export function getGroupSettlementDebtLists(
  balances: GroupBalances | null,
  memberIds: readonly string[],
  viewerUid: string,
): GroupSettlementDebtLists {
  const orphanDebts = getGroupOrphanDebts(
    balances?.directDebts ?? [],
    memberIds,
    viewerUid,
  );

  return {
    debts: excludeGroupOrphanDebts(balances?.debts ?? [], orphanDebts),
    orphanDebts,
  };
}
