import type { AppLanguage } from "@/shared/types/language.types";

import type { LegalDocumentId } from "../constants/legal-urls";
import type { LegalDocument, LegalDocumentIdMap } from "../types/legal-document.types";
import accountDeletionEn from "./account-deletion.en.json";
import accountDeletionEs from "./account-deletion.es.json";
import legalNoticeEn from "./legal-notice.en.json";
import legalNoticeEs from "./legal-notice.es.json";
import privacyEn from "./privacy.en.json";
import privacyEs from "./privacy.es.json";
import termsEn from "./terms.en.json";
import termsEs from "./terms.es.json";

/**
 * Snapshot of the public documents bundled with the app. The app never depends on
 * the static site being published, so the documents are readable offline and
 * on a device without a browser.
 */
const CONTENT: Record<AppLanguage, LegalDocumentIdMap> = {
  es: {
    privacy: privacyEs as unknown as LegalDocument,
    terms: termsEs as unknown as LegalDocument,
    "legal-notice": legalNoticeEs as unknown as LegalDocument,
    "account-deletion": accountDeletionEs as unknown as LegalDocument,
  },
  en: {
    privacy: privacyEn as unknown as LegalDocument,
    terms: termsEn as unknown as LegalDocument,
    "legal-notice": legalNoticeEn as unknown as LegalDocument,
    "account-deletion": accountDeletionEn as unknown as LegalDocument,
  },
};

export function getLegalDocument(
  id: LegalDocumentId,
  language: AppLanguage,
): LegalDocument {
  return CONTENT[language][id];
}
