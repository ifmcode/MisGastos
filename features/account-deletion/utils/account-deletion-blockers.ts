import type { Friend } from "@/features/friends/types/friend.types";

import type { AccountDeletionStatus } from "../types/account-deletion.types";
import {
  buildFriendBlockers,
  buildGroupBlockers,
  compareAccountDeletionBlockers,
  type AccountDeletionGroupSnapshot,
} from "./account-deletion-blocker-builders";

export type { AccountDeletionGroupSnapshot } from "./account-deletion-blocker-builders";

export interface BuildAccountDeletionBlockersInput {
  viewerUid: string;
  friends: readonly Friend[];
  groups: readonly AccountDeletionGroupSnapshot[];
}

/**
 * Pure settled-balance engine. The literal ticket rule is "every 1:1 friend
 * balance is zero AND every group member net is zero in every currency", plus an
 * ownership blocker for a group the user owns with other members. The result is
 * deterministically ordered so the UI list never jumps between reads.
 */
export function buildAccountDeletionBlockers(
  input: BuildAccountDeletionBlockersInput,
): AccountDeletionStatus {
  const blockers = [
    ...input.groups.flatMap((snapshot) =>
      buildGroupBlockers(input.viewerUid, snapshot),
    ),
    ...buildFriendBlockers(input.friends),
  ].sort(compareAccountDeletionBlockers);

  return { settled: blockers.length === 0, blockers };
}
