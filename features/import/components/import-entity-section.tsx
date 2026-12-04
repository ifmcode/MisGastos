import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ImportResolution } from "../types/import.types";
import { importStyles as styles } from "../styles/import.styles";
import {
  ImportEntityRow,
  type ImportEntityDecision,
} from "./import-entity-row";

export interface ImportEntitySectionProps {
  kind: "wallet" | "category";
  mode: "new" | "conflict";
  decisions: readonly ImportEntityDecision[];
  disabled: boolean;
  onResolutionChange: (key: string, resolution: ImportResolution) => void;
  onNameChange: (key: string, name: string) => void;
}

/** List of new entities or collisions for one entity kind. */
export function ImportEntitySection({
  kind,
  mode,
  decisions,
  disabled,
  onResolutionChange,
  onNameChange,
}: ImportEntitySectionProps) {
  const theme = useFormTheme();
  const { tr } = useScopedTranslation("import");

  if (decisions.length === 0) return null;

  const isWallet = kind === "wallet";
  const isNew = mode === "new";
  const titleKey = isNew
    ? isWallet
      ? "entity.walletsTitle"
      : "entity.categoriesTitle"
    : isWallet
      ? "conflicts.walletsTitle"
      : "conflicts.categoriesTitle";
  const descriptionKey = isNew
    ? isWallet
      ? "entity.walletsDescription"
      : "entity.categoriesDescription"
    : isWallet
      ? "conflicts.walletsDescription"
      : "conflicts.categoriesDescription";

  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle} accessibilityRole="header">
        {tr(titleKey)}
      </ThemedText>
      <ThemedText style={[styles.sectionDescription, { color: theme.muted }]}>
        {tr(descriptionKey)}
      </ThemedText>

      <View style={styles.entityList}>
        {decisions.map((decision) => (
          <ImportEntityRow
            key={decision.key}
            decision={decision}
            kind={kind}
            disabled={disabled}
            onResolutionChange={(resolution) =>
              onResolutionChange(decision.key, resolution)
            }
            onNameChange={(name) => onNameChange(decision.key, name)}
          />
        ))}
      </View>
    </View>
  );
}
