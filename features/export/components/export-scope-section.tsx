import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { WalletPickerDialog } from "@/features/wallets/components/wallet-picker-dialog";
import { WalletSelectButton } from "@/features/wallets/components/wallet-select-button";
import type { Wallet } from "@/features/wallets/types/wallet.types";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ExportScopeKind } from "../hooks/use-export-screen";
import { exportStyles as styles } from "../styles/export.styles";

export interface ExportScopeSectionProps {
  scopeKind: ExportScopeKind;
  /** Active wallets first, archived ones included. */
  wallets: readonly Wallet[];
  selectedWallet: Wallet | null;
  pickerVisible: boolean;
  disabled: boolean;
  onChangeScopeKind: (kind: ExportScopeKind) => void;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onSelectWallet: (walletId: string) => void;
}

/**
 * Segmented "all wallets" / "one wallet" scope. Picking one wallet opens the
 * shared wallet popup, which also lists archived wallets so they can be
 * exported. Nothing is preselected for the single-wallet scope.
 */
export function ExportScopeSection({
  scopeKind,
  wallets,
  selectedWallet,
  pickerVisible,
  disabled,
  onChangeScopeKind,
  onOpenPicker,
  onClosePicker,
  onSelectWallet,
}: ExportScopeSectionProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("export");
  const options = [
    { kind: "all" as const, label: t("scope.all"), hint: t("scope.allHint") },
    {
      kind: "wallet" as const,
      label: t("scope.wallet"),
      hint: t("scope.walletHint"),
    },
  ];

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {t("scope.title")}
      </ThemedText>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("scope.groupAccessibility")}
        style={[
          styles.segmented,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {options.map((option) => {
          const selected = option.kind === scopeKind;

          return (
            <Pressable
              key={option.kind}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityHint={option.hint}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onChangeScopeKind(option.kind)}
              style={({ pressed }) => [
                styles.segmentedOption,
                selected && { backgroundColor: theme.primarySoft },
                pressed && styles.segmentedOptionPressed,
                disabled && styles.segmentedOptionDisabled,
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentedLabel,
                  { color: selected ? theme.text : theme.muted },
                ]}
              >
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {scopeKind === "wallet" ? (
        <>
          <WalletSelectButton
            wallet={selectedWallet}
            disabled={disabled}
            accessibilityPrefix={t("scope.walletPrefix")}
            onPress={onOpenPicker}
          />

          {selectedWallet === null ? (
            <ThemedText style={[styles.helper, { color: theme.muted }]}>
              {t("scope.missingWallet")}
            </ThemedText>
          ) : null}

          <WalletPickerDialog
            visible={pickerVisible}
            wallets={wallets}
            selectedId={selectedWallet?.id ?? ""}
            disabled={disabled}
            accessibilityPrefix={t("scope.walletPrefix")}
            onSelect={onSelectWallet}
            onClose={onClosePicker}
          />
        </>
      ) : null}
    </View>
  );
}
