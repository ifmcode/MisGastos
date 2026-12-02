import { useRouter, type Href } from "expo-router";
import { useCallback } from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import type { AccountDeletionBlocker } from "@/features/account-deletion/types/account-deletion.types";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { LoadingState } from "@/shared/components/molecules/loading-state";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { useAccountDeletionScreen } from "../hooks/use-account-deletion-screen";
import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";
import { AccountDeletionBlockers } from "./account-deletion-blockers";
import { AccountDeletionExplanation } from "./account-deletion-explanation";
import { AccountDeletionFooter } from "./account-deletion-footer";
import { AccountDeletionHeader } from "./account-deletion-header";
import { AccountDeletionReauth } from "./account-deletion-reauth";
import { AccountDeletionReadyCard } from "./account-deletion-ready-card";
import { AccountDeletionSuccess } from "./account-deletion-success";
import { AccountDeletionWarnings } from "./account-deletion-warnings";

/**
 * `/account-deletion` route. It only orchestrates the hook and the sections;
 * the settled check, the counters and the destructive call live in the hook.
 */
export function AccountDeletionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useScopedTranslation("account");
  const deletion = useAccountDeletionScreen();

  const settle = useCallback(
    (blocker: AccountDeletionBlocker) => {
      const href =
        blocker.kind === "friend"
          ? `/social/friends/${blocker.id}`
          : `/social/groups/${blocker.id}/settle`;

      router.push(href as Href);
    },
    [router],
  );

  const transferOwnership = useCallback(
    (blocker: AccountDeletionBlocker) => {
      router.push(`/social/groups/${blocker.id}` as Href);
    },
    [router],
  );

  const loading = deletion.status === "loading";
  const failed = deletion.status === "error";
  const settled = deletion.deletionStatus?.settled === true;
  const showSections = !deletion.success && !loading && !failed;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AccountDeletionHeader
          email={deletion.identity?.email ?? null}
          onBack={() => router.back()}
        />

        {deletion.success ? <AccountDeletionSuccess /> : null}

        {!deletion.success && loading ? (
          <LoadingState message={t("loading")} variant="inline" />
        ) : null}

        {!deletion.success && failed ? (
          <ErrorState
            title={t("loadErrorTitle")}
            message={deletion.errorMessage ?? t("errors.LOAD_FAILED")}
            retryLabel={t("retry")}
            retryAccessibilityLabel={t("retryAccessibility")}
            onRetry={deletion.retry}
            variant="inline"
          />
        ) : null}

        {showSections ? (
          <>
            <AccountDeletionExplanation />

            <AccountDeletionWarnings
              isOffline={deletion.isOffline}
              pendingCount={deletion.pendingCount}
              conflictCount={deletion.conflictCount}
            />

            {settled ? (
              <AccountDeletionReadyCard />
            ) : (
              <AccountDeletionBlockers
                blockers={deletion.blockers}
                onSettle={settle}
                onTransferOwnership={transferOwnership}
              />
            )}

            <AccountDeletionReauth
              methods={deletion.reauthMethods}
              method={deletion.reauthMethod}
              password={deletion.password}
              deleting={deletion.deleting}
              onSelectMethod={deletion.selectReauthMethod}
              onChangePassword={deletion.setPassword}
            />

            <AccountDeletionFooter
              canDelete={deletion.canDelete}
              deleting={deletion.deleting}
              errorMessage={deletion.errorMessage}
              confirm={deletion.confirm}
              onRequestDelete={deletion.requestDelete}
            />
          </>
        ) : null}
      </ScrollView>
    </ThemedView>
  );
}
