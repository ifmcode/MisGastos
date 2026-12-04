import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { DEFAULT_CURRENCY } from "@/shared/constants/currencies";
import { useAppLocale } from "@/shared/hooks/use-app-locale";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ImportPlan } from "../types/import.types";
import { findWalletCurrency } from "../utils/import-plan-view";
import {
  importPalette,
  importStyles as styles,
} from "../styles/import.styles";

export interface ImportWarningsProps {
  plan: ImportPlan;
}

/**
 * Non-blocking warnings: parser warnings plus the balance comparison. They
 * never disable the confirmation.
 */
export function ImportWarnings({ plan }: ImportWarningsProps) {
  const theme = useFormTheme();
  const locale = useAppLocale();
  const { t, tr } = useScopedTranslation("import");
  const hasWarnings =
    plan.warnings.length > 0 || plan.balanceWarnings.length > 0;

  if (!hasWarnings) return null;

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("warnings.title")}
      </ThemedText>
      <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
        {t("warnings.description")}
      </ThemedText>

      {plan.warnings.length > 0 ? (
        <View style={styles.warningList}>
          {plan.warnings.map((warning, index) => (
            <View
              key={`${warning.code}-${index}`}
              style={styles.warningRow}
            >
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={theme.warning}
                accessible={false}
              />
              <ThemedText
                style={[styles.warningText, { color: theme.warningText }]}
              >
                {tr(`warnings.${warning.code}`, {
                  row: warning.row ?? "-",
                  value: warning.value ?? "-",
                })}
              </ThemedText>
            </View>
          ))}
        </View>
      ) : null}

      {plan.balanceWarnings.length > 0 ? (
        <View
          style={[
            styles.warningCard,
            {
              backgroundColor: theme.warningSurface,
              borderColor: theme.border,
              borderRadius: 12,
              padding: 12,
            },
          ]}
        >
          <View style={styles.warningRow}>
            <Ionicons
              name="calculator-outline"
              size={importPalette.iconSize}
              color={theme.warning}
              accessible={false}
            />
            <View style={styles.warningList}>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.warningTitle, { color: theme.warningText }]}
              >
                {t("balances.title")}
              </ThemedText>
              <ThemedText
                style={[styles.warningText, { color: theme.warningText }]}
              >
                {t("balances.description")}
              </ThemedText>
            </View>
          </View>

          {plan.balanceWarnings.map((warning) => {
            const currency =
              findWalletCurrency(plan, warning.walletName) ??
              plan.settings?.preferredCurrency ??
              DEFAULT_CURRENCY;

            return (
              <ThemedText
                key={`${warning.walletName}-${warning.expectedCents}`}
                style={[styles.warningText, { color: theme.warningText }]}
              >
                {t(
                  warning.mode === "reused"
                    ? "balances.reusedRow"
                    : "balances.row",
                  {
                    wallet: warning.walletName,
                    expected: locale.formatCurrency(
                      warning.expectedCents / 100,
                      currency,
                    ),
                    recomputed: locale.formatCurrency(
                      warning.recomputedCents / 100,
                      currency,
                    ),
                  },
                )}
              </ThemedText>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
