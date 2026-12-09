import type { AppLanguage } from "@/shared/types/language.types";

/** Static hosting fallback used when the environment does not set a base URL. */
export const DEFAULT_LEGAL_BASE_URL =
  "https://ifmcode.github.io/MisGastos/legal";

/** Public documents linked from the app and from the Play Store listing. */
export const LEGAL_DOCUMENT_IDS = [
  "privacy",
  "terms",
  "legal-notice",
  "account-deletion",
] as const;

export type LegalDocumentId = (typeof LEGAL_DOCUMENT_IDS)[number];

/** File prefix of each document; the language suffix is appended by `getLegalUrl`. */
const DOCUMENT_FILES: Record<LegalDocumentId, string> = {
  privacy: "privacy-policy",
  terms: "terms",
  "legal-notice": "legal-notice",
  "account-deletion": "account-deletion",
};

/**
 * Resolves the configured base URL, trims it and removes trailing slashes so
 * the joined path never contains `//`. An empty or missing value falls back to
 * the GitHub Pages location.
 */
export function resolveLegalBaseUrl(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  const base = trimmed.length > 0 ? trimmed : DEFAULT_LEGAL_BASE_URL;

  return base.replace(/\/+$/, "");
}

/**
 * Public URL base for the Play Store listing and the static site. The in-app
 * reader renders the bundled documents and does not depend on this host.
 */
export const LEGAL_BASE_URL = resolveLegalBaseUrl(
  process.env.EXPO_PUBLIC_LEGAL_BASE_URL,
);

/** Public URL of one legal document in the requested app language. */
export function getLegalUrl(
  id: LegalDocumentId,
  language: AppLanguage,
): string {
  return `${LEGAL_BASE_URL}/${DOCUMENT_FILES[id]}.${language}.html`;
}
