import { useCallback, useState } from "react";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import type {
  AccountDeletionOwnedGroup,
  AccountDeletionSuccessors,
} from "@/features/account-deletion/types/account-deletion.types";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { LoadingState } from "@/shared/components/molecules/loading-state";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";
import { getEligibleSuccessors } from "../utils/account-deletion-successors";
import { AccountDeletionReadyCard } from "./account-deletion-ready-card";
import { AccountDeletionSuccessorPicker } from "./account-deletion-successor-picker";
import { AccountDeletionSuccessorRow } from "./account-deletion-successor-row";

export interface AccountDeletionSuccessorsProps {
  groups: readonly AccountDeletionOwnedGroup[];
  successors: AccountDeletionSuccessors;
  loading: boolean;
  error: string | null;
  onSelectSuccessor: (groupId: string, uid: string) => void;
  onRetry: () => void;
}

/**
 * Required successor step: one row per owned shared group, a modal picker with
 * the eligible members and the compact ready card when no group continues.
 */
export function AccountDeletionSuccessors({
  groups,
  successors,
  loading,
  error,
  onSelectSuccessor,
  onRetry,
}: AccountDeletionSuccessorsProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const openGroup =
    groups.find((entry) => entry.group.id === openGroupId) ?? null;

  const closePicker = useCallback(() => setOpenGroupId(null), []);
  const selectSuccessor = useCallback(
    (uid: string) => {
      if (!openGroup) return;

      onSelectSuccessor(openGroup.group.id, uid);
      setOpenGroupId(null);
    },
    [onSelectSuccessor, openGroup],
  );

  if (loading) {
    return (
      <LoadingState message={t("successors.loading")} variant="inline" />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        retryLabel={t("successors.retry")}
        retryAccessibilityLabel={t("successors.retryAccessibility")}
        onRetry={onRetry}
        variant="inline"
      />
    );
  }

  if (groups.length === 0) {
    return <AccountDeletionReadyCard />;
  }

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        {t("successors.title")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("successors.body")}
      </ThemedText>

      {groups.map((entry) => (
        <AccountDeletionSuccessorRow
          key={entry.group.id}
          entry={entry}
          successorUid={successors[entry.group.id]}
          onPress={() => setOpenGroupId(entry.group.id)}
        />
      ))}

      <AccountDeletionSuccessorPicker
        visible={openGroup !== null}
        groupName={openGroup?.group.name ?? ""}
        members={
          openGroup
            ? getEligibleSuccessors(openGroup.members, openGroup.group.ownerId)
            : []
        }
        selectedUid={openGroup ? (successors[openGroup.group.id] ?? "") : ""}
        onSelect={selectSuccessor}
        onClose={closePicker}
      />
    </View>
  );
}
