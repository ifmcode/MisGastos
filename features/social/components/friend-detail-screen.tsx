import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { ErrorBanner } from "@/shared/components/molecules/error-banner";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { Fab } from "@/shared/components/molecules/fab";
import { LoadingState } from "@/shared/components/molecules/loading-state";

import { useFriendDetailNavigation } from "../hooks/use-friend-detail-navigation";
import { useFriendDetailScreen } from "../hooks/use-friend-detail-screen";
import { friendDetailStyles as styles } from "../styles/friend-detail.styles";
import { FriendDetailDeletedNotice } from "./friend-detail-deleted-notice";
import { FriendDetailHeader } from "./friend-detail-header";
import { FriendDetailMissingState } from "./friend-detail-missing-state";
import { FriendDetailModals } from "./friend-detail-modals";
import { FriendDetailTimeline } from "./friend-detail-timeline";
import { FriendOrphanDebtSection } from "./friend-orphan-debt-section";
import { SocialRouteHeader } from "./social-route-header";

function readUid(value: string | string[] | undefined): string {
  const first = Array.isArray(value) ? value[0] : value;

  return (first ?? "").trim();
}

/** Friend detail: identity and balances, pair expenses and the remove action. */
export function FriendDetailScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation(["social", "common"]);
  const params = useLocalSearchParams<{ uid?: string | string[] }>();
  const screen = useFriendDetailScreen({ uid: readUid(params.uid) });
  const { editor, removal, header, writeOff } = screen;
  const navigation = useFriendDetailNavigation({
    friendUid: header?.uid ?? null,
  });
  const showRouteHeader =
    screen.status === "loading" || screen.status === "error";

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {showRouteHeader ? (
        <SocialRouteHeader
          title={t("friendDetail.title")}
          onBack={navigation.leave}
        />
      ) : null}

      {screen.status === "loading" ? (
        <LoadingState message={t("friendDetail.loading")} />
      ) : screen.status === "error" ? (
        <ErrorState
          title={t("friendDetail.errorTitle")}
          message={screen.error ?? ""}
          retryLabel={t("common:actions.retry")}
          retryAccessibilityLabel={t("friendDetail.retryAccessibility")}
          onRetry={screen.reload}
        />
      ) : !header ? (
        <FriendDetailMissingState onBack={navigation.leave} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ErrorBanner message={screen.error} />

          <FriendDetailHeader
            header={header}
            busy={removal.busy}
            removing={removal.removing}
            onBack={navigation.leave}
            onRemove={removal.requestRemove}
            onSettle={navigation.openSettlementForm}
          />

          {header.deleted ? <FriendDetailDeletedNotice /> : null}

          <ErrorBanner message={screen.removalError} />

          {screen.orphanDebts.length > 0 ? (
            <>
              <ErrorBanner message={writeOff.error} />
              <FriendOrphanDebtSection
                lines={screen.orphanDebts}
                busyCurrency={writeOff.busyCurrency}
                onWriteOff={writeOff.request}
                onRegisterPayment={navigation.registerOrphanPayment}
              />
            </>
          ) : null}

          <FriendDetailTimeline
            currentEntries={screen.timelineCurrent}
            settledEntries={screen.timelineSettled}
            friends={screen.friends}
            viewerUid={screen.viewerUid}
            loading={screen.timelineLoading}
            error={screen.timelineError}
            onRetry={screen.reloadTimeline}
            onOpenExpense={navigation.openExpense}
            onOpenSettlement={navigation.openSettlement}
            showSettled={screen.showSettled}
            onToggleSettled={screen.toggleSettled}
          />
        </ScrollView>
      )}

      {header && !header.deleted ? (
        <Fab
          accessibilityLabel={t("friendDetail.fabAccessibility", {
            name: header.name,
          })}
          accessibilityHint={t("friendDetail.fabHint")}
          bottom={insets.bottom + 24}
          onPress={editor.openCreate}
        />
      ) : null}

      <FriendDetailModals
        editor={editor}
        friends={screen.friends}
        removeConfirm={removal.confirm}
        writeOffConfirm={writeOff.confirm}
      />
    </ThemedView>
  );
}
