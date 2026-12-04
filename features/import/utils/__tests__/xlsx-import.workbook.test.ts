import { describe, expect, it } from "@jest/globals";
import * as XLSX from "xlsx";

import {
  IMPORT_MOVEMENT_BASE_HEADERS,
  IMPORT_TRANSFER_BASE_HEADERS,
} from "@/features/import/constants/import-layout";
import {
  assertRequiredSheets,
  readDataSheet,
  readImportWorkbook,
  readOptionalSheet,
} from "@/features/import/utils/xlsx-import.workbook";

function workbookBase64(
  sheets: Array<{ name: string; rows: unknown[][] }>,
): string {
  const workbook = XLSX.utils.book_new();
  for (const sheet of sheets) {
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet(sheet.rows),
      sheet.name,
    );
  }
  return XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
}

const title = "Lista de gastos para el período entre 1 y 30";

describe("xlsx workbook reader", () => {
  it("rejects an empty or unreadable payload", () => {
    expect(() => readImportWorkbook("")).toThrow(
      expect.objectContaining({ code: "EMPTY_WORKBOOK" }),
    );
  });

  it("validates mandatory sheet order and presence", () => {
    const base64 = workbookBase64([
      { name: "Gastos", rows: [[title]] },
      { name: "Ingresos", rows: [[title]] },
      { name: "Transferencias", rows: [[title]] },
    ]);
    const workbook = readImportWorkbook(base64);
    expect(() => assertRequiredSheets(workbook)).not.toThrow();

    const wrongOrder = readImportWorkbook(
      workbookBase64([
        { name: "Ingresos", rows: [[title]] },
        { name: "Gastos", rows: [[title]] },
        { name: "Transferencias", rows: [[title]] },
      ]),
    );
    expect(() => assertRequiredSheets(wrongOrder)).toThrow(
      expect.objectContaining({ code: "INVALID_SHEET_ORDER" }),
    );

    const missing = readImportWorkbook(
      workbookBase64([{ name: "Gastos", rows: [[title]] }]),
    );
    expect(() => assertRequiredSheets(missing)).toThrow(
      expect.objectContaining({ code: "MISSING_SHEET" }),
    );
  });

  it("accepts base, Notas and Notas+Id header variants", () => {
    const variants = [
      IMPORT_MOVEMENT_BASE_HEADERS,
      [...IMPORT_MOVEMENT_BASE_HEADERS, "Notas"],
      [...IMPORT_MOVEMENT_BASE_HEADERS, "Notas", "Id"],
    ];

    for (const headers of variants) {
      const workbook = readImportWorkbook(
        workbookBase64([
          {
            name: "Gastos",
            rows: [[title], [...headers], ["2026-11-10", "C", "W", 1, "EUR", 1, "EUR", "", "", "", "x"]],
          },
        ]),
      );
      expect(readDataSheet(workbook, "Gastos", "expense")).toHaveLength(1);
    }
  });

  it("rejects a data sheet with a bad title or header", () => {
    const workbook = readImportWorkbook(
      workbookBase64([
        {
          name: "Transferencias",
          rows: [["Otra cosa"], [...IMPORT_TRANSFER_BASE_HEADERS]],
        },
      ]),
    );

    expect(() => readDataSheet(workbook, "Transferencias", "transfer")).toThrow(
      expect.objectContaining({ code: "INVALID_TITLE" }),
    );
  });

  it("reads optional sheets and rejects a mutated optional header", () => {
    const base64 = workbookBase64([
      { name: "Carteras", rows: [["name", "type"], ["Efectivo", "cash"]] },
      { name: "Categorías", rows: [["nombre"], ["Comida"]] },
    ]);
    const workbook = readImportWorkbook(base64);

    expect(readOptionalSheet(workbook, "Carteras", ["name", "type"])).toHaveLength(1);
    expect(readOptionalSheet(workbook, "Missing", ["name"])).toBeNull();
    expect(() => readOptionalSheet(workbook, "Categorías", ["name"])).toThrow(
      expect.objectContaining({ code: "INVALID_HEADER" }),
    );
  });

  it("filters fully blank data rows", () => {
    const workbook = readImportWorkbook(
      workbookBase64([
        {
          name: "Gastos",
          rows: [
            [title],
            [...IMPORT_MOVEMENT_BASE_HEADERS],
            [],
            ["2026-11-10", "C", "W", 1, "EUR", 1, "EUR", "", "", "", "x"],
            [null, null],
          ],
        },
      ]),
    );

    expect(readDataSheet(workbook, "Gastos", "expense")).toHaveLength(1);
  });
});
