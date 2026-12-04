import { describe, expect, it } from "@jest/globals";

import {
  mutateFixture,
  readFixtureBase64,
  removeSheet,
  setCell,
} from "@/features/import/__tests__/import.fixtures";
import { ImportError } from "@/features/import/utils/import.errors";
import { parseXlsxModel } from "@/features/import/utils/xlsx-import.source";

const MY_FINANCE = "my-finance-period-sample.xlsx";
const APP_EXPORT = "misgastos-export-sample.xlsx";

function walletsByName(model: ReturnType<typeof parseXlsxModel>) {
  return new Map(model.wallets.map((wallet) => [wallet.name, wallet]));
}

function categoriesByNameType(model: ReturnType<typeof parseXlsxModel>) {
  return new Map(
    model.categories.map((category) => [
      `${category.type}:${category.name}`,
      category,
    ]),
  );
}

describe("parseXlsxModel - My Finance period export", () => {
  const model = parseXlsxModel(readFixtureBase64(MY_FINANCE));

  it("reads the three mandatory sheets with no settings metadata", () => {
    expect(model.source).toBe("my-finance");
    expect(model.formatVersion).toBe(0);
    expect(model.settings).toBeNull();
    expect(model.movements).toHaveLength(6);
    expect(model.transfers).toHaveLength(3);
    expect(model.categories).toHaveLength(6);
  });

  it("infers one wallet per pipe name with the default other type", () => {
    const wallets = walletsByName(model);

    expect(model.wallets).toHaveLength(2);
    expect(wallets.get("Cartera principal")?.type).toBe("other");
    expect(wallets.get("Cartera principal")?.inferred).toBe(true);
    expect(wallets.get("Ahorros")?.inferred).toBe(true);
  });

  it("keeps the account-currency pair and ignores the third-currency pair", () => {
    const taxi = model.movements.find((movement) => movement.concept === "Taxi");

    expect(taxi?.amountCents).toBe(320);
    expect(taxi?.currency).toBe("EUR");
  });

  it("parses Excel serial and fractional datetime dates to the right day", () => {
    const byConcept = new Map(
      model.movements.map((movement) => [movement.concept, movement]),
    );

    expect(byConcept.get("Compra semanal")?.date).toBe("2026-11-30");
    expect(byConcept.get("Cena")?.date).toBe("2026-11-29");
    expect(byConcept.get("Alquiler")?.date).toBe("2026-11-27");
    expect(byConcept.get("Regalo cumpleaños")?.date).toBe("2026-10-25");
  });

  it("maps Comentario to concept and Notas to notes, preserving text", () => {
    const special = model.movements.find(
      (movement) => movement.concept === "Compra semanal",
    );
    const multiline = model.movements.find(
      (movement) => movement.concept === "Cena",
    );

    expect(special?.notes).toBe('Pago "especial"');
    expect(multiline?.notes).toBe("Acentos: ñ, á, €\nsegunda línea");
  });

  it("warns when the incoming transfer amount differs", () => {
    const warning = model.warnings.find(
      (entry) => entry.code === "INCOMING_TRANSFER_AMOUNT_MISMATCH",
    );

    expect(warning).toBeDefined();
    expect(warning?.row).toBe(4);
    expect(model.transfers).toHaveLength(3);
  });

  it("uses the wallet name left of the pipe", () => {
    expect(model.movements.every((movement) => !movement.walletName.includes("|"))).toBe(
      true,
    );
    expect(
      model.transfers.every((transfer) => !transfer.fromWalletName.includes("|")),
    ).toBe(true);
  });
});

describe("parseXlsxModel - MisGastos export", () => {
  const model = parseXlsxModel(readFixtureBase64(APP_EXPORT));

  it("reads the six sheets and the metadata", () => {
    expect(model.source).toBe("misgastos-xlsx");
    expect(model.formatVersion).toBe(1);
    expect(model.movements).toHaveLength(6);
    expect(model.transfers).toHaveLength(3);
    expect(model.wallets).toHaveLength(2);
    expect(model.categories).toHaveLength(6);
  });

  it("applies Carteras metadata including the archived wallet", () => {
    const wallets = walletsByName(model);
    const main = wallets.get("Cartera principal");
    const savings = wallets.get("Ahorros");

    expect(main).toMatchObject({
      type: "bank",
      currency: "EUR",
      includeInTotal: true,
      balanceCents: 52340,
      inferred: false,
    });
    expect(savings).toMatchObject({
      type: "cash",
      currency: "EUR",
      includeInTotal: false,
      balanceCents: 25000,
      archivedAt: "2026-11-15T00:00:00Z",
      inferred: false,
    });
    expect(main?.id).toBe("w-1");
  });

  it("reads the Ajustes values", () => {
    expect(model.settings).toMatchObject({
      formatVersion: 1,
      exportedAt: "2026-12-02T13:51:54Z",
      appVersion: "1.0.0",
      preferredCurrency: "EUR",
      language: "es",
      theme: "system",
      includeInTotalDefault: true,
    });
  });

  it("resolves explicit categories by id and infers the missing ones", () => {
    const categories = categoriesByNameType(model);
    const food = categories.get("expense:Alimentación");
    const transport = categories.get("expense:Transporte");

    expect(food?.id).toBe("c-1");
    expect(food?.inferred).toBe(false);
    expect(transport?.inferred).toBe(true);
    expect(categories.has("income:Salario")).toBe(true);
  });

  it("parses ISO dates and keeps notes quotes and newlines", () => {
    const dinner = model.movements.find((movement) => movement.concept === "Cena");

    expect(dinner?.date).toBe("2026-11-29");
    expect(dinner?.notes).toBe("Acentos: ñ, á, €\nsegunda línea");
  });
});

describe("parseXlsxModel - rejections", () => {
  it("rejects a workbook missing a mandatory sheet", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      removeSheet(workbook, "Ingresos"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "MISSING_SHEET" }),
    );
  });

  it("rejects a mutated header", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Gastos", "A2", "Fecha"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "INVALID_HEADER" }),
    );
  });

  it("rejects a non-title first row", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Gastos", "A1", "Otra cosa"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "INVALID_TITLE" }),
    );
  });

  it("rejects malformed money", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Gastos", "F3", "abc"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "INVALID_MONEY" }),
    );
  });

  it("rejects an invalid date", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Gastos", "A3", "no-es-fecha"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "INVALID_DATE" }),
    );
  });

  it("rejects duplicate ids", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Gastos", "M3", "exp-002"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "DUPLICATE_ID" }),
    );
  });

  it("rejects a newer formatVersion", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Ajustes", "B2", "2"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "UNSUPPORTED_VERSION" }),
    );
  });

  it("rejects a malformed Ajustes version", () => {
    const base64 = mutateFixture(APP_EXPORT, (workbook) =>
      setCell(workbook, "Ajustes", "B2", "uno"),
    );

    expect(() => parseXlsxModel(base64)).toThrow(
      expect.objectContaining({ code: "INVALID_FORMAT_VERSION" }),
    );
  });

  it("surfaces ImportError instances with stable codes", () => {
    expect(() => parseXlsxModel("")).toThrow(ImportError);
  });
});
