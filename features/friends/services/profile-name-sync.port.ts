/**
 * TICKET-092: best-effort propagation of the last published display name into
 * the social records that retain it. Implemented by the groups repository; the
 * friends service only depends on this narrow port so the features stay acyclic.
 */
export interface IProfileNameSyncPort {
  /** Writes the caller's own key in every group, only when it changed. */
  syncMemberNames(uid: string, displayName: string | null): Promise<void>;
}
