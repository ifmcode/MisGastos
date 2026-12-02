import NetInfo from "@react-native-community/netinfo";

import { getDeviceTokensService } from "@/features/notifications/services/device-tokens.factory";
import { allowOwnerLocalWrites } from "@/shared/lib/local-db/owner-revocation";
import { resolveNetworkStatus } from "@/shared/utils/network-status";

import type {
  AccountDeletionConnectivityPort,
  AccountDeletionLocalStatePort,
  AccountDeletionPushTokensPort,
} from "./account-deletion.deps";

/** NetInfo snapshot collapsed to the binary "definitely online" check. */
export function createAccountDeletionConnectivityPort(): AccountDeletionConnectivityPort {
  return {
    async isOnline() {
      const state = await NetInfo.fetch();

      // Only a definite offline blocks the purge; an unmeasured probe must not
      // stop a deletion the user explicitly confirmed.
      return (
        resolveNetworkStatus({
          isConnected: state.isConnected,
          isInternetReachable: state.isInternetReachable,
        }) !== "offline"
      );
    },
  };
}

/**
 * Local SQLite/AsyncStorage state. The sync engine is imported dynamically so
 * the account-deletion path does not pull Firestore into the auth flow.
 */
export function createAccountDeletionLocalStatePort(): AccountDeletionLocalStatePort {
  return {
    async readPending(uid) {
      const { readSyncOverview } = await import(
        "@/features/sync/services/sync-overview"
      );
      const overview = await readSyncOverview(uid);

      return {
        pendingCount: overview.pendingCount,
        conflictCount: overview.conflictCount,
      };
    },
    async purge(uid) {
      const { purgeAccountLocalData } = await import(
        "@/features/sync/services/account-local-data"
      );

      await purgeAccountLocalData(uid);
    },
    restore(uid) {
      allowOwnerLocalWrites(uid);
    },
  };
}

/** Device push token revoke + delete through the notifications service. */
export function createAccountDeletionPushTokensPort(): AccountDeletionPushTokensPort {
  return {
    async purge(uid) {
      await getDeviceTokensService().purgePushToken(uid);
    },
  };
}
