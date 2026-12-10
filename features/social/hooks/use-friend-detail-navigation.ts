import { useRouter, type Href } from "expo-router";
import { useCallback } from "react";

import type { FriendDetailBalanceLine } from "@/features/friends/utils/friend-detail";
import type { Settlement } from "@/features/settlements/types/settlement.types";
import type { SharedExpense } from "@/features/shared-expenses/types/shared-expense.types";

export interface FriendDetailNavigation {
  leave: () => void;
  openExpense: (expense: SharedExpense) => void;
  openSettlement: (settlement: Settlement) => void;
  /** Settlement form of the pair debt, without a currency step. */
  openSettlementForm: () => void;
  /** Settlement form of one orphan line, with its currency preselected. */
  registerOrphanPayment: (line: FriendDetailBalanceLine) => void;
}

function buildSettlementHref(friendUid: string, currency?: string): Href {
  const uid = encodeURIComponent(friendUid);
  const query = currency
    ? `?friendUid=${uid}&currency=${encodeURIComponent(currency)}`
    : `?friendUid=${uid}`;

  return `/social/settlements/new${query}` as Href;
}

/**
 * TICKET-091: navigation callbacks of the friend detail. The orphan payment
 * reuses the normal settlement route because the service already skips the
 * deleted account, so no second form is mounted here.
 */
export function useFriendDetailNavigation({
  friendUid,
}: {
  friendUid: string | null;
}): FriendDetailNavigation {
  const router = useRouter();

  const leave = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/social" as Href);
  }, [router]);

  const openExpense = useCallback(
    (expense: SharedExpense) => {
      router.push(`/social/expenses/${expense.id}` as Href);
    },
    [router],
  );

  const openSettlement = useCallback(
    (settlement: Settlement) => {
      router.push(`/social/settlements/${settlement.id}` as Href);
    },
    [router],
  );

  const openSettlementForm = useCallback(() => {
    if (!friendUid) return;

    router.push(buildSettlementHref(friendUid));
  }, [friendUid, router]);

  const registerOrphanPayment = useCallback(
    (line: FriendDetailBalanceLine) => {
      if (!friendUid) return;

      router.push(buildSettlementHref(friendUid, line.currency));
    },
    [friendUid, router],
  );

  return {
    leave,
    openExpense,
    openSettlement,
    openSettlementForm,
    registerOrphanPayment,
  };
}
