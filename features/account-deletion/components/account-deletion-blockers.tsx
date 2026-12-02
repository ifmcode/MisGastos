import { View } from "react-native";

import type { AccountDeletionBlocker } from "@/features/account-deletion/types/account-deletion.types";
import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";
import { AccountDeletionBlockerRow } from "./account-deletion-blocker-row";

export interface AccountDeletionBlockersProps {
  blockers: AccountDeletionBlocker[];
  onSettle: (blocker: AccountDeletionBlocker) => void;
  onTransferOwnership: (blocker: AccountDeletionBlocker) => void;
}

function blockerKey(blocker: AccountDeletionBlocker): string {
  return [
    blocker.kind,
    blocker.id,
    blocker.currency ?? "none",
    blocker.netCents ?? "none",
  ].join(":");
}

/** Every outstanding balance that keeps the deletion disabled. */
export function AccountDeletionBlockers({
  blockers,
  onSettle,
  onTransferOwnership,
}: AccountDeletionBlockersProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        {t("blockers.title")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("blockers.hint")}
      </ThemedText>

      {blockers.map((blocker) => (
        <AccountDeletionBlockerRow
          key={blockerKey(blocker)}
          blocker={blocker}
          onSettle={onSettle}
          onTransferOwnership={onTransferOwnership}
        />
      ))}
    </View>
  );
}
