import type {
  GroupSettlementProfile,
  IGroupSettlementProfilePort,
} from "../group-settlement-profile.port";

/**
 * In-memory `publicProfiles` reader: a seeded uid is a live account, any other
 * uid has no profile (deleted). TICKET-087 write-off guard.
 */
export class FakeGroupSettlementProfileReader
  implements IGroupSettlementProfilePort
{
  readonly liveUids = new Set<string>();
  readonly calls: string[] = [];

  seedLiveProfile(uid: string): void {
    this.liveUids.add(uid);
  }

  async getPublicProfile(uid: string): Promise<GroupSettlementProfile | null> {
    this.calls.push(uid);

    return this.liveUids.has(uid) ? { uid } : null;
  }
}
