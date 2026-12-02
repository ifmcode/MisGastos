import type { LegalDocumentId } from "../constants/legal-urls";

/** Structured block of a legal document rendered natively in the app. */
export type LegalBlock =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "identity"; rows: Array<{ label: string; value: string }> };

export interface LegalDocument {
  title: string;
  blocks: LegalBlock[];
}

export type LegalDocumentIdMap = Record<LegalDocumentId, LegalDocument>;
