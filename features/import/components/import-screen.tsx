import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { ErrorState } from "@/shared/components/molecules/error-state";
import { LoadingState } from "@/shared/components/molecules/loading-state";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { useImportScreen } from "../hooks/use-import-screen";
import { importStyles as styles } from "../styles/import.styles";
import { ImportEmptyCard } from "./import-empty-card";
import { ImportHeader } from "./import-header";
import { ImportPreflight } from "./import-preflight";
import { ImportResultCard } from "./import-result-card";

/**
 * `/import` route. It only orchestrates the state machine and the sections;
 * file access, preflight, choices and writes live in the hooks.
 */
export function ImportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, tr } = useScopedTranslation("import");
  const screen = useImportScreen();
  const showPreflight =
    screen.plan !== null &&
    (screen.status === "preflight" || screen.status === "writing");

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
          <ImportHeader onBack={() => router.back()} />

          {screen.status === "idle" ? (
            <>
              {screen.fileErrorKey ? (
                <ErrorState
                  variant="inline"
                  message={tr(screen.fileErrorKey)}
                  retryLabel={t("actions.retry")}
                  retryAccessibilityLabel={t("retryAccessibility")}
                  onRetry={screen.retry}
                />
              ) : null}
              <ImportEmptyCard onPick={screen.pickFile} />
            </>
          ) : null}

          {screen.status === "reading" ? (
            <LoadingState message={t("loading.reading")} variant="inline" />
          ) : null}

          {showPreflight ? <ImportPreflight screen={screen} /> : null}

          {screen.status === "done" && screen.writeResult ? (
            <ImportResultCard
              result={screen.writeResult}
              settings={screen.plan?.settings ?? null}
              applySettings={screen.plan?.choices.applySettings === true}
              onReset={screen.reset}
            />
          ) : null}
        </View>
      </ScrollView>
    </ThemedView>
  );
}
