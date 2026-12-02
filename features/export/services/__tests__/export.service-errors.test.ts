import { describe, expect, it } from "@jest/globals";
import * as XLSX from "xlsx";
import {
  SAMPLE_REQUEST,
  makeSampleSnapshot,
  sampleExpenses,
} from "@/features/export/__tests__/export.fixtures";
import {
  buildSampleWorkbook,
  expectExportCode,
} from "@/features/export/__tests__/export.test-helpers";
import { ExportService } from "@/features/export/services/export.service";

describe("ExportService error codes", () => {
  it("raises NO_DATA when the range matches no record", () => {
    expectExportCode(
      () =>
        buildSampleWorkbook(makeSampleSnapshot(), {
          scope: { kind: "all" },
          range: { from: "2020-01-01", to: "2020-12-31" },
        }),
      "NO_DATA",
    );
  });

  it("raises NO_DATA when every record is soft-deleted", () => {
    const snapshot = makeSampleSnapshot({
      transactions: sampleExpenses.map((transaction) => ({
        ...transaction,
        deletedAt: "2026-11-30T00:00:00Z",
      })),
      transfers: [],
    });

    expectExportCode(() => buildSampleWorkbook(snapshot), "NO_DATA");
  });

  it("raises INVALID_RANGE for a reversed or malformed range", () => {
    expectExportCode(
      () =>
        buildSampleWorkbook(makeSampleSnapshot(), {
          scope: { kind: "all" },
          range: { from: "2026-12-31", to: "2026-01-01" },
        }),
      "INVALID_RANGE",
    );
    expectExportCode(
      () =>
        buildSampleWorkbook(makeSampleSnapshot(), {
          scope: { kind: "all" },
          range: { from: "2026-13-01", to: null },
        }),
      "INVALID_RANGE",
    );
  });

  it("raises WALLET_NOT_FOUND for an unknown wallet scope", () => {
    expectExportCode(
      () =>
        buildSampleWorkbook(makeSampleSnapshot(), {
          scope: { kind: "wallet", walletId: "missing" },
          range: SAMPLE_REQUEST.range,
        }),
      "WALLET_NOT_FOUND",
    );
  });
});

describe("ExportService serialization", () => {
  it("serializes a workbook to a base64 XLSX payload", () => {
    const service = new ExportService();
    const workbook = service.buildWorkbook(
      makeSampleSnapshot(),
      SAMPLE_REQUEST,
    );

    const base64 = service.serialize(workbook);
    const decoded = XLSX.read(base64, { type: "base64" });

    expect(typeof base64).toBe("string");
    expect(decoded.SheetNames).toEqual(workbook.sheets.map((sheet) => sheet.name));
  });

  it("builds a file with the workbook name and row count", () => {
    const file = new ExportService().buildFile(
      makeSampleSnapshot(),
      SAMPLE_REQUEST,
    );

    const decoded = XLSX.read(file.base64, { type: "base64" });
    const rows = XLSX.utils.sheet_to_json<unknown[]>(
      decoded.Sheets["Transferencias"],
      { header: 1, raw: true },
    );

    expect(file.fileName).toBe(
      "misgastos-ana-garcia-todas-2026-11-01_2026-11-30.xlsx",
    );
    expect(file.rowCount).toBe(9);
    expect(rows[2][7]).toBe("");
    expect(rows[2][8]).toBe("Ahorro mensual");
  });
});
