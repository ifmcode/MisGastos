import { View } from "react-native";

import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";
import { AccountDeletionWarningBanner } from "./account-deletion-warning-banner";

export interface AccountDeletionWarningsProps {
  isOffline: boolean;
  pendingCount: number;
  conflictCount: number;
}

/** Offline and pending-sync notices that keep the final action disabled. */
export function AccountDeletionWarnings({
  isOffline,
  pendingCount,
  conflictCount,
}: AccountDeletionWarningsProps) {
  const { t } = useScopedTranslation("account");

  if (!isOffline && pendingCount === 0 && conflictCount === 0) return null;

  return (
    <View style={styles.section}>
      {isOffline ? (
        <AccountDeletionWarningBanner message={t("warnings.offline")} />
      ) : null}
      {pendingCount > 0 ? (
        <AccountDeletionWarningBanner
          message={t("warnings.pending", { count: pendingCount })}
        />
      ) : null}
      {conflictCount > 0 ? (
        <AccountDeletionWarningBanner
          message={t("warnings.conflicts", { count: conflictCount })}
        />
      ) : null}
    </View>
  );
}
