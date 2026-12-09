import type { CurrencyCode } from "@/shared/constants/currencies";
import { getTodayIsoDate } from "@/shared/utils/date";

import type { Settlement } from "../types/settlement.types";
import {
  getCurrencyNetBalanceCents,
  getOutstandingDebtCents,
  getSettlementDebtorCreditor,
} from "../utils/settlement-debt";
import { SettlementOperationError } from "./settlement.errors";
import {
  assertSettlementFriendship,
  loadSettlementBalances,
} from "./settlement-guards";
import {
  buildCreateSettlementDto,
  buildSettlementParticipantIds,
} from "./settlement-persist";
import type { SettlementWriteDeps } from "./settlement-write-deps";

/**
 * TICKET-087: closes the full outstanding debt of a pair whose counterparty was
 * deleted. No money moves, no wallet or income is touched and the deleted
 * account is never notified. The direction comes from the retained ledger and
 * the amount is always the whole debt in `currency`, never partial.
 */
export async function writeOffSettlementWithRepository(
  deps: SettlementWriteDeps,
  viewerUid: string,
  friendUid: string,
  currency: CurrencyCode,
): Promise<Settlement> {
  const friend = friendUid.trim();
  if (friend.length === 0 || friend === viewerUid) {
    throw new SettlementOperationError("FRIEND_NOT_FOUND");
  }

  await assertSettlementFriendship(deps.friendsRepository, viewerUid, friend);

  const profile = await deps.friendsRepository.getPublicProfile(friend);
  if (profile) throw new SettlementOperationError("WRITE_OFF_NOT_ALLOWED");

  const balances = await loadSettlementBalances(
    deps.ledgerRepository,
    viewerUid,
    friend,
  );
  const direction = getSettlementDebtorCreditor({
    viewerUid,
    friendUid: friend,
    netBalanceCents: getCurrencyNetBalanceCents(balances, currency),
  });
  if (!direction) throw new SettlementOperationError("NO_DEBT");

  const amountCents = getOutstandingDebtCents(balances, currency);
  if (amountCents <= 0) throw new SettlementOperationError("NO_DEBT");

  const participantIds = buildSettlementParticipantIds(viewerUid, friend);
  const now = new Date().toISOString();
  const dto = buildCreateSettlementDto({
    value: {
      friendUid: friend,
      amountCents,
      currency,
      date: getTodayIsoDate(),
      note: "",
      walletId: null,
      categoryId: null,
    },
    participantIds,
    direction,
    viewerUid,
    now,
    writeOff: true,
  });

  // No notification builder: the counterparty account no longer exists.
  return deps.repository.createSettlement(dto);
}
