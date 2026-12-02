import { describe, expect, it } from "@jest/globals";

import { LEGAL_DOCUMENT_IDS } from "../../constants/legal-urls";
import { getLegalDocument } from "../legal-content";

describe("bundled legal content", () => {
  it("has a non-empty document for every id and language", () => {
    for (const language of ["es", "en"] as const) {
      for (const documentId of LEGAL_DOCUMENT_IDS) {
        const document = getLegalDocument(documentId, language);

        expect(document.title.trim().length).toBeGreaterThan(0);
        expect(document.blocks.length).toBeGreaterThan(0);
        expect(
          document.blocks.some((block) => block.kind === "paragraph"),
        ).toBe(true);
      }
    }
  });

  it("keeps the Spanish and English titles distinct", () => {
    expect(getLegalDocument("privacy", "es").title).toBe(
      "Política de privacidad",
    );
    expect(getLegalDocument("privacy", "en").title).toBe("Privacy policy");
    expect(getLegalDocument("terms", "es").title).toBe("Términos de uso");
    expect(getLegalDocument("terms", "en").title).toBe("Terms of use");
  });
});
