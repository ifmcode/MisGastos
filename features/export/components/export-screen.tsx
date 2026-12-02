import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { LoadingState } from "@/shared/components/molecules/loading-state";

import { useExportScreen } from "../hooks/use-export-screen";
import { exportStyles as styles } from "../styles/export.styles";
import { ExportActions } from "./export-actions";
import { ExportHeader } from "./export-header";
import { ExportNote } from "./export-note";
import { ExportRangeSection } from "./export-range-section";
import { ExportScopeSection } from "./export-scope-section";

/**
 * `/export` route. It only orchestrates the hook and the sections; data,
 * validation and the platform calls live in the hooks.
 */
export function ExportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation(["export", "common"]);
  const screen = useExportScreen();
  const disabled = screen.busy !== "idle";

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
        <View style={styles.content}>
          <ExportHeader onBack={() => router.back()} />

          {screen.loading ? (
            <LoadingState message={t("loading")} variant="inline" />
          ) : null}

          {!screen.loading && screen.loadError ? (
            <ErrorState
              variant="inline"
              message={screen.loadError}
              retryLabel={t("common:actions.retry")}
              retryAccessibilityLabel={t("retryAccessibility")}
              onRetry={screen.reload}
            />
          ) : null}

          {screen.ready ? (
            <>
              <ExportScopeSection
                scopeKind={screen.scopeKind}
                wallets={screen.wallets}
                selectedWallet={screen.selectedWallet}
                pickerVisible={screen.pickerVisible}
                disabled={disabled}
                onChangeScopeKind={screen.selectScopeKind}
                onOpenPicker={screen.openWalletPicker}
                onClosePicker={screen.closeWalletPicker}
                onSelectWallet={screen.selectWallet}
              />

              <ExportRangeSection
                range={screen.range}
                disabled={disabled}
                onChangeFrom={screen.changeFrom}
                onChangeTo={screen.changeTo}
                onClearFrom={screen.clearFrom}
                onClearTo={screen.clearTo}
              />

              <ExportActions
                busy={screen.busy}
                canExport={screen.canExport}
                errorMessage={screen.errorMessage}
                successMessage={screen.successMessage}
                onExportXlsx={screen.exportXlsx}
                onExportPdf={screen.exportPdf}
              />
            </>
          ) : null}

          <ExportNote />
        </View>
      </ScrollView>
    </ThemedView>
  );
}
