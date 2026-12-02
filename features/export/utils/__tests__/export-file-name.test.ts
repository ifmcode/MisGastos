import { describe, expect, it } from "@jest/globals";
import {
  buildExportFileName,
  slugifyExportSegment,
} from "@/features/export/utils/export-file-name";

describe("export-file-name", () => {
  it("builds the all-wallets name with both bounds", () => {
    expect(
      buildExportFileName({
        accountName: "Ana García",
        scope: { kind: "all" },
        range: { from: "2026-01-01", to: "2026-12-31" },
      }),
    ).toBe("misgastos-ana-garcia-todas-2026-01-01_2026-12-31.xlsx");
  });

  it("slugifies the selected wallet", () => {
    expect(
      buildExportFileName({
        accountName: "ana@example.com",
        scope: { kind: "wallet", walletId: "w-1" },
        range: { from: "2026-01-01", to: "2026-12-31" },
        walletName: "Cuenta Ahorro",
      }),
    ).toBe("misgastos-ana-example-com-cuenta-ahorro-2026-01-01_2026-12-31.xlsx");
  });

  it("falls back to the wallet id when the name is missing", () => {
    expect(
      buildExportFileName({
        accountName: "Ana",
        scope: { kind: "wallet", walletId: "w-1" },
        range: { from: null, to: null },
      }),
    ).toBe("misgastos-ana-w-1-completo.xlsx");
  });

  it("uses cuenta when the wallet slug is empty", () => {
    expect(
      buildExportFileName({
        accountName: "Ana",
        scope: { kind: "wallet", walletId: "@@@" },
        range: { from: null, to: null },
      }),
    ).toBe("misgastos-ana-cuenta-completo.xlsx");
  });

  it("describes partial and empty ranges", () => {
    const scope = { kind: "all" } as const;

    expect(
      buildExportFileName({
        accountName: "Ana",
        scope,
        range: { from: "2026-01-01", to: null },
      }),
    ).toBe("misgastos-ana-todas-desde-2026-01-01.xlsx");

    expect(
      buildExportFileName({
        accountName: "Ana",
        scope,
        range: { from: null, to: "2026-12-31" },
      }),
    ).toBe("misgastos-ana-todas-hasta-2026-12-31.xlsx");

    expect(
      buildExportFileName({
        accountName: "Ana",
        scope,
        range: { from: null, to: null },
      }),
    ).toBe("misgastos-ana-todas-completo.xlsx");
  });

  it("uses cuenta when the account slug is empty", () => {
    expect(
      buildExportFileName({
        accountName: "  @@@ ",
        scope: { kind: "all" },
        range: { from: null, to: null },
      }),
    ).toBe("misgastos-cuenta-todas-completo.xlsx");
  });

  describe("slugifyExportSegment", () => {
    it("lowercases, strips diacritics and collapses separators", () => {
      expect(slugifyExportSegment("Año Nuevo (2026)")).toBe("ano-nuevo-2026");
      expect(slugifyExportSegment("  --Ñandú__Pérez--  ")).toBe(
        "nandu-perez",
      );
      expect(slugifyExportSegment("€")).toBe("");
    });

    it("caps the slug at 40 characters without a trailing dash", () => {
      const slug = slugifyExportSegment("a".repeat(38) + " bcd");

      expect(slug).toHaveLength(40);
      expect(slug.endsWith("-")).toBe(false);
    });
  });
});
