/**
 * Minimal `publicProfiles` reader for the group write-off (TICKET-087). Every
 * live account keeps its profile until the purge deletes it, so an absent
 * document is the proof that the counterparty account no longer exists. The
 * narrow port keeps this feature out of the friends module while letting
 * `IFriendsRepository` satisfy it structurally in the factory.
 */
export interface GroupSettlementProfile {
  uid: string;
}

export interface IGroupSettlementProfilePort {
  /** `null` when `publicProfiles/{uid}` does not exist (deleted account). */
  getPublicProfile(uid: string): Promise<GroupSettlementProfile | null>;
}
