import { useRouter } from "expo-router";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { LoadingState } from "@/shared/components/molecules/loading-state";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { useAccountDeletionScreen } from "../hooks/use-account-deletion-screen";
import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";
import { AccountDeletionExplanation } from "./account-deletion-explanation";
import { AccountDeletionFooter } from "./account-deletion-footer";
import { AccountDeletionHeader } from "./account-deletion-header";
import { AccountDeletionReauth } from "./account-deletion-reauth";
import { AccountDeletionSuccess } from "./account-deletion-success";
import { AccountDeletionSuccessors } from "./account-deletion-successors";
import { AccountDeletionWarnings } from "./account-deletion-warnings";

/**
 * `/account-deletion` route. It only orchestrates the hook and the sections;
 * the owned groups, the counters and the destructive call live in the hooks.
 */
export function AccountDeletionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useScopedTranslation("account");
  const deletion = useAccountDeletionScreen();

  const loading = deletion.status === "loading";
  const failed = deletion.status === "error";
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

            <AccountDeletionSuccessors
              groups={deletion.ownedGroups}
              successors={deletion.successors}
              loading={deletion.groupsLoading}
              error={deletion.groupsError}
              onSelectSuccessor={deletion.setSuccessor}
              onRetry={deletion.retryGroups}
            />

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
