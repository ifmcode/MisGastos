import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppLanguage } from "@/shared/hooks/use-app-language";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import { getLegalDocument } from "../content/legal-content";
import { LEGAL_DOCUMENT_IDS, type LegalDocumentId } from "../constants/legal-urls";
import { legalStyles as styles } from "../styles/legal.styles";
import { LegalDocumentBody } from "./legal-document-body";
import { LegalDocumentHeader } from "./legal-document-header";

function readDocumentId(value: string | string[] | undefined): LegalDocumentId | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return null;

  return (
    LEGAL_DOCUMENT_IDS.find((documentId) => documentId === candidate) ?? null
  );
}

/** Native reader for one bundled legal draft; it needs no network. */
export function LegalDocumentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language } = useAppLanguage();
  const { t } = useScopedTranslation("legal");
  const theme = useFormTheme();
  const params = useLocalSearchParams<{ document?: string }>();
  const documentId = readDocumentId(params.document);
  const document = documentId ? getLegalDocument(documentId, language) : null;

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
        <LegalDocumentHeader
          title={document?.title ?? t("documentNotFound.title")}
          onBack={() => router.back()}
        />

        <View
          style={[
            styles.draftCard,
            {
              borderColor: theme.warning,
              backgroundColor: theme.warningSurface,
            },
          ]}
        >
          <ThemedText
            type="defaultSemiBold"
            style={{ color: theme.warningText }}
          >
            {t("draft.title")}
          </ThemedText>
          <ThemedText style={[styles.cardBody, { color: theme.warningText }]}>
            {t("draft.body")}
          </ThemedText>
        </View>

        {document ? (
          <LegalDocumentBody blocks={document.blocks} />
        ) : (
          <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
            {t("documentNotFound.body")}
          </ThemedText>
        )}
      </ScrollView>
    </ThemedView>
  );
}
