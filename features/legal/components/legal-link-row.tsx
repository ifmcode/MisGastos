import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { LegalDocumentId } from "../constants/legal-urls";
import { legalPalette, legalStyles as styles } from "../styles/legal.styles";

export interface LegalLinkRowProps {
  documentId: LegalDocumentId;
}

/** Card row that opens one bundled legal document inside the app. */
export function LegalLinkRow({ documentId }: LegalLinkRowProps) {
  const theme = useFormTheme();
  const router = useRouter();
  const { tr } = useScopedTranslation("legal");
  const title = tr(`documents.${documentId}.title`);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tr(`documents.${documentId}.accessibility`)}
      accessibilityHint={tr(`documents.${documentId}.hint`)}
      onPress={() => router.push(`/legal/${documentId}` as Href)}
      style={({ pressed }) => [
        styles.row,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.rowPressed,
      ]}
    >
      <View style={styles.rowContent}>
        <ThemedText type="defaultSemiBold">{title}</ThemedText>
        <ThemedText style={[styles.rowDescription, { color: theme.muted }]}>
          {tr(`documents.${documentId}.description`)}
        </ThemedText>
      </View>
      <Ionicons
        name="document-text-outline"
        size={legalPalette.externalIconSize}
        color={theme.muted}
        accessible={false}
      />
    </Pressable>
  );
}
