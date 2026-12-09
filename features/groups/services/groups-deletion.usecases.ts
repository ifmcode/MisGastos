import type { Group } from "../types/group.types";
import {
  leaveGroupRecord,
  transferGroupOwnershipRecord,
} from "./group-membership-write";
import { requireGroupViewer } from "./group-guards";
import { GroupsJoinUseCases } from "./groups-join.usecases";

/**
 * Account-purge membership use cases in their own class so `groups.service.ts`
 * keeps the normal membership surface and the file stays under the size limit.
 * Both reuse the normal records: no validation or history event is duplicated.
 */
export class GroupsDeletionUseCases extends GroupsJoinUseCases {
  async leaveGroupForDeletion(
    viewerUid: string,
    groupId: string,
  ): Promise<Group> {
    return leaveGroupRecord(
      this.writeDeps,
      requireGroupViewer(viewerUid),
      groupId,
      { targetName: null, skipBalanceGuard: true },
    );
  }

  async transferOwnershipForDeletion(
    viewerUid: string,
    groupId: string,
    newOwnerId: string,
  ): Promise<Group> {
    return transferGroupOwnershipRecord(
      this.writeDeps,
      requireGroupViewer(viewerUid),
      groupId,
      newOwnerId,
    );
  }
}
