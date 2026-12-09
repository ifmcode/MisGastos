import type { CurrencyCode } from "@/shared/constants/currencies";
import { getTodayIsoDate } from "@/shared/utils/date";

import type { GroupSettlement } from "../types/group-settlement.types";
import { GroupExpenseOperationError } from "./group-expense.errors";
import { assertGroupExpenseMember } from "./group-expense-guards";
import { loadGroupPairDebt } from "./group-settlement-debt";
import {
  assertWriteOffCounterparty,
  assertWriteOffCounterpartyProfile,
  requireGroupForSettlement,
} from "./group-settlement-guards";
import {
  buildCreateGroupSettlementDto,
  buildGroupSettlementParticipantIds,
} from "./group-settlement-persist";
import type { GroupSettlementWriteDeps } from "./group-settlement-write-deps";

/**
 * TICKET-087: closes the full outstanding group debt of a pair whose
 * counterparty is no longer a member (deleted account). It uses the stored
 * pair ledger, not the simplified suggestion, and writes `writeOff: true` with
 * an empty receiver link. No money moves and the deleted account is not
 * notified.
 */
export async function writeOffGroupSettlementRecord(
  deps: GroupSettlementWriteDeps,
  viewerUid: string,
  groupId: string,
  counterpartyUid: string,
  currency: CurrencyCode,
): Promise<GroupSettlement> {
  const counterparty = counterpartyUid.trim();
  const group = await requireGroupForSettlement(
    deps.groupsRepository,
    groupId,
  );
  assertGroupExpenseMember(group, viewerUid);
  assertWriteOffCounterparty(group, counterparty);

  // A live but expelled member is still in no `memberIds`: only the missing
  // profile proves the account was deleted, exactly like the rules branch.
  const profile = await deps.profiles.getPublicProfile(counterparty);
  assertWriteOffCounterpartyProfile(profile !== null);

  const debt = await loadGroupPairDebt({
    expensesRepository: deps.expensesRepository,
    settlementsRepository: deps.repository,
    groupId: group.id,
    currency,
    fromUserId: viewerUid,
    toUserId: counterparty,
    // The stored pair ledger closes the orphan edge; the simplified suggestion
    // may route through unrelated members, so it is not used here.
    simplifyDebts: false,
  });
  if (!debt) throw new GroupExpenseOperationError("NO_DEBT");

  const participantIds = buildGroupSettlementParticipantIds(
    debt.fromUserId,
    debt.toUserId,
  );
  const now = new Date().toISOString();
  const dto = buildCreateGroupSettlementDto({
    value: {
      groupId: group.id,
      fromUserId: debt.fromUserId,
      toUserId: debt.toUserId,
      amountCents: debt.amountCents,
      currency,
      date: getTodayIsoDate(),
      note: "",
      walletId: null,
      categoryId: null,
    },
    participantIds,
    viewerUid,
    now,
    writeOff: true,
  });

  // No notification builder: the counterparty account no longer exists.
  return deps.repository.createGroupSettlement(dto);
}
