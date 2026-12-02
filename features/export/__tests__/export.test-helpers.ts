import { expect } from "@jest/globals";
import { SAMPLE_REQUEST, makeSampleSnapshot } from "./export.fixtures";
import { ExportService } from "../services/export.service";
import { ExportServiceError } from "../utils/export.errors";
import type {
  ExportRequest,
  ExportSheet,
  ExportSnapshot,
  ExportWorkbook,
} from "../types/export.types";

export function getSheet(workbook: ExportWorkbook, name: string): ExportSheet {
  const sheet = workbook.sheets.find((candidate) => candidate.name === name);
  if (!sheet) throw new Error(`Missing sheet ${name}`);
  return sheet;
}

export function expectExportCode(run: () => unknown, code: string): void {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ExportServiceError);
    expect((error as ExportServiceError).code).toBe(code);
    return;
  }
  throw new Error("Expected the call to throw");
}

export function buildSampleWorkbook(
  snapshot: ExportSnapshot = makeSampleSnapshot(),
  request: ExportRequest = SAMPLE_REQUEST,
): ExportWorkbook {
  return new ExportService().buildWorkbook(snapshot, request);
}
