import { TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type {
  ImportCategoryDecision,
  ImportResolution,
  ImportWalletDecision,
} from "../types/import.types";
import { importStyles as styles } from "../styles/import.styles";
import { ImportChoiceGroup } from "./import-choice-group";

export type ImportEntityDecision =
  | ImportWalletDecision
  | ImportCategoryDecision;

export interface ImportEntityRowProps {
  decision: ImportEntityDecision;
  kind: "wallet" | "category";
  disabled: boolean;
  onResolutionChange: (resolution: ImportResolution) => void;
  onNameChange: (name: string) => void;
}

/**
 * One imported wallet or category. Its name is editable when it will be
 * created or renamed, and the resolutions come from the preflight contract.
 */
export function ImportEntityRow({
  decision,
  kind,
  disabled,
  onResolutionChange,
  onNameChange,
}: ImportEntityRowProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("import");
  const renaming = decision.resolution === "rename";
  const editable = !disabled && (decision.status === "new" || renaming);
  const typeLabel =
    kind === "wallet"
      ? tr(`types.wallet.${decision.type}`)
      : tr(`types.category.${decision.type}`);
  const currency = "currency" in decision ? decision.currency : null;
  const options = decision.allowedResolutions.map((resolution) => ({
    value: resolution,
    label: tr(`resolution.${resolution}`),
  }));

  return (
    <View style={[styles.entityRow, { borderColor: theme.border }]}>
      <View style={styles.entityHeader}>
        <ThemedText type="defaultSemiBold" style={styles.entityName}>
          {decision.sourceName}
        </ThemedText>
        <ThemedText style={[styles.entityMeta, { color: theme.muted }]}>
          {tr(`status.${decision.status}`)}
        </ThemedText>
      </View>

      {decision.status !== "new" && decision.existingName ? (
        <ThemedText style={[styles.entityHint, { color: theme.muted }]}>
          {t("conflicts.existing", { name: decision.existingName })}
        </ThemedText>
      ) : null}

      <ThemedText style={[styles.entityHint, { color: theme.muted }]}>
        {kind === "wallet" && currency
          ? `${t("entity.currency", { currency })} · ${t("entity.walletType", {
              type: typeLabel,
            })}`
          : t("entity.categoryType", { type: typeLabel })}
      </ThemedText>

      <View style={styles.fieldGroup}>
        <ThemedText style={[styles.fieldLabel, { color: theme.muted }]}>
          {renaming ? t("entity.newNameLabel") : t("entity.nameLabel")}
        </ThemedText>
        <TextInput
          value={decision.name}
          onChangeText={onNameChange}
          editable={editable}
          accessibilityLabel={t("entity.nameAccessibility", {
            name: decision.sourceName,
          })}
          accessibilityState={{ disabled: !editable }}
          placeholderTextColor={theme.muted}
          style={[
            styles.input,
            {
              backgroundColor: editable ? theme.surface : theme.background,
              borderColor: theme.border,
              color: editable ? theme.text : theme.muted,
            },
          ]}
        />
      </View>

      <ImportChoiceGroup
        options={options}
        selected={decision.resolution}
        groupLabel={t("resolution.groupAccessibility", {
          name: decision.sourceName,
        })}
        disabled={disabled}
        onChange={onResolutionChange}
      />
    </View>
  );
}
