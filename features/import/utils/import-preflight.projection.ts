import type {
  ImportCategoryDecision,
  ImportModel,
  ImportRecordDecision,
  ImportWalletDecision,
} from "../types/import.types";
import { collectCreatedRecordKeys } from "./import-preflight.shared";

interface BalanceEvent {
  date: string;
  order: number;
  deltaCents: number;
}

export interface WalletProjection {
  /** Income - expense - outgoing transfers + incoming transfers. */
  netCents: number;
  /** Lowest running balance across the planned events (starts at 0). */
  minRunningCents: number;
  hasOutgoingTransfer: boolean;
}

const EMPTY_PROJECTION: WalletProjection = {
  netCents: 0,
  minRunningCents: 0,
  hasOutgoingTransfer: false,
};

interface MutableProjection {
  events: BalanceEvent[];
  hasOutgoingTransfer: boolean;
}

/**
 * Projects every wallet from the records that will actually be written. The
 * projection is the single source for the opening balance and the balance
 * warning, so both use the same chronology.
 */
export function projectWalletBalances(
  model: ImportModel,
  wallets: readonly ImportWalletDecision[],
  categories: readonly ImportCategoryDecision[],
  records: readonly ImportRecordDecision[],
): Map<string, WalletProjection> {
  const created = collectCreatedRecordKeys(
    model,
    wallets,
    categories,
    records,
  );
  const mutable = new Map<string, MutableProjection>();

  model.movements.forEach((movement, index) => {
    if (!created.movements.has(movement.key)) return;
    addEvent(mutable, movement.walletKey, {
      date: movement.date,
      order: index,
      deltaCents:
        movement.type === "income"
          ? movement.amountCents
          : -movement.amountCents,
    });
  });

  model.transfers.forEach((transfer, index) => {
    if (!created.transfers.has(transfer.key)) return;
    const order = model.movements.length + index;
    addEvent(mutable, transfer.fromWalletKey, {
      date: transfer.date,
      order,
      deltaCents: -transfer.amountCents,
    });
    addEvent(mutable, transfer.toWalletKey, {
      date: transfer.date,
      order,
      deltaCents: transfer.amountCents,
    });
    getMutable(mutable, transfer.fromWalletKey).hasOutgoingTransfer = true;
  });

  const projections = new Map<string, WalletProjection>();

  for (const [walletKey, entry] of mutable) {
    projections.set(walletKey, projectEntry(entry));
  }

  return projections;
}

export function readProjection(
  projections: ReadonlyMap<string, WalletProjection>,
  walletKey: string,
): WalletProjection {
  return projections.get(walletKey) ?? EMPTY_PROJECTION;
}

function addEvent(
  mutable: Map<string, MutableProjection>,
  walletKey: string,
  event: BalanceEvent,
): void {
  getMutable(mutable, walletKey).events.push(event);
}

function getMutable(
  mutable: Map<string, MutableProjection>,
  walletKey: string,
): MutableProjection {
  const existing = mutable.get(walletKey);
  if (existing) return existing;

  const entry: MutableProjection = {
    events: [],
    hasOutgoingTransfer: false,
  };
  mutable.set(walletKey, entry);
  return entry;
}

function projectEntry(entry: MutableProjection): WalletProjection {
  const events = [...entry.events].sort((left, right) => {
    if (left.date !== right.date) return left.date < right.date ? -1 : 1;
    return left.order - right.order;
  });

  let running = 0;
  let minimum = 0;

  for (const event of events) {
    running += event.deltaCents;
    minimum = Math.min(minimum, running);
  }

  return {
    netCents: running,
    minRunningCents: minimum,
    hasOutgoingTransfer: entry.hasOutgoingTransfer,
  };
}
