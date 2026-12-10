import { ScrollView, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { SocialRouteHeader } from "@/features/social/components/social-route-header";
import type { GroupMember } from "@/features/groups/types/group.types";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { ErrorBanner } from "@/shared/components/molecules/error-banner";
import type { UseConfirmDialogResult } from "@/shared/hooks/use-confirm-dialog";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { groupSettlementsStyles as styles } from "../styles/group-settlements.styles";
import type { GroupDebt } from "../types/group-balance.types";
import type { GroupDebtWriteOffRequest } from "../types/group-debt-action.types";
import { GroupDebtRow } from "./group-debt-row";
import { GroupOrphanDebtList } from "./group-orphan-debt-list";

export interface GroupSettlementDebtStepProps {
  /** Normal list in the current toggle mode, without the orphan edges. */
  debts: readonly GroupDebt[];
  /** Direct orphan edges of the viewer, always shown apart from the list. */
  orphanDebts: readonly GroupDebt[];
  members: readonly GroupMember[];
  /** TICKET-092: retained names for former and deleted members. */
  preservedNames?: Readonly<Record<string, string>>;
  viewerUid: string;
  /** Group setting behind the direct/simplified caption of the normal list. */
  simplifyDebts: boolean;
  /** True while an orphan debt is being closed from this list. */
  writeOffBusy: boolean;
  /** Translated failure of the last write-off, announced above the list. */
  writeOffError: string | null;
  writeOffConfirm: UseConfirmDialogResult;
  onBack: () => void;
  /** Opens the form of the chosen live pair on the same route. */
  onSelect: (debt: GroupDebt) => void;
  /** Closes the orphan debt of a pair whose counterparty was deleted. */
  onWriteOff: (request: GroupDebtWriteOffRequest) => void;
}

/**
 * Debt picker shown before the settlement form when the route opens without a
 * pair. The normal list follows the group toggle; the orphan section always
 * reads the direct ledger, so a rerouted simplification cannot hide it.
 */
export function GroupSettlementDebtStep({
  debts,
  orphanDebts,
  members,
  preservedNames,
  viewerUid,
  simplifyDebts,
  writeOffBusy,
  writeOffError,
  writeOffConfirm,
  onBack,
  onSelect,
  onWriteOff,
}: GroupSettlementDebtStepProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("groups");
  const empty = debts.length === 0 && orphanDebts.length === 0;

  return (
    <>
      <SocialRouteHeader
        title={t("settleStep.title")}
        subtitle={t("settleStep.subtitle")}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ErrorBanner message={writeOffError} />

        {debts.length === 0 ? null : (
          <>
            <ThemedText style={[styles.stepCaption, { color: theme.muted }]}>
              {simplifyDebts
                ? t("settleStep.simplified")
                : t("settleStep.direct")}
            </ThemedText>

            <View
              accessibilityRole="list"
              accessibilityLabel={t("settleStep.listAccessibility")}
              style={styles.stepList}
            >
              {debts.map((debt) => (
                <GroupDebtRow
                  key={`${debt.currency}-${debt.fromUserId}-${debt.toUserId}`}
                  debt={debt}
                  members={members}
                  preservedNames={preservedNames}
                  viewerUid={viewerUid}
                  writeOffBusy={writeOffBusy}
                  onSettle={onSelect}
                  onWriteOff={onWriteOff}
                />
              ))}
            </View>
          </>
        )}

        <GroupOrphanDebtList
          debts={orphanDebts}
          members={members}
          preservedNames={preservedNames}
          viewerUid={viewerUid}
          writeOffBusy={writeOffBusy}
          onSettle={onSelect}
          onWriteOff={onWriteOff}
        />

        {empty ? (
          <ThemedText style={[styles.stepEmpty, { color: theme.muted }]}>
            {t("settleStep.empty")}
          </ThemedText>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={writeOffConfirm.visible}
        title={writeOffConfirm.title}
        message={writeOffConfirm.message}
        confirmLabel={writeOffConfirm.confirmLabel}
        cancelLabel={writeOffConfirm.cancelLabel}
        onConfirm={writeOffConfirm.confirm}
        onCancel={writeOffConfirm.close}
      />
    </>
  );
}
