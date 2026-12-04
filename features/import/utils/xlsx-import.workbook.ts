import * as XLSX from "xlsx";

import {
  IMPORT_MOVEMENT_BASE_HEADERS,
  IMPORT_REQUIRED_SHEETS,
  IMPORT_SHEET_NAMES,
  IMPORT_TITLE_PREFIXES,
  IMPORT_TRANSFER_BASE_HEADERS,
} from "../constants/import-layout";
import { ImportError } from "./import.errors";
import {
  buildAllowedHeaders,
  isBlank,
  matchesHeader,
  normalizeHeaderRow,
} from "./xlsx-import.headers";

export interface SheetRow {
  /** 1-based row inside the sheet. */
  row: number;
  cells: unknown[];
}

export interface ImportWorkbookSheets {
  byName: Map<string, SheetRow[]>;
  /** Sheet names in workbook order. */
  names: string[];
}

export type DataSheetKind = "expense" | "income" | "transfer";

const TITLE_BY_KIND: Record<DataSheetKind, string> = {
  expense: IMPORT_TITLE_PREFIXES.expense,
  income: IMPORT_TITLE_PREFIXES.income,
  transfer: IMPORT_TITLE_PREFIXES.transfer,
};

const BASE_HEADERS_BY_KIND: Record<DataSheetKind, readonly string[]> = {
  expense: IMPORT_MOVEMENT_BASE_HEADERS,
  income: IMPORT_MOVEMENT_BASE_HEADERS,
  transfer: IMPORT_TRANSFER_BASE_HEADERS,
};

/** Decodes the base64 payload and keeps rows with their real row numbers. */
export function readImportWorkbook(base64: string): ImportWorkbookSheets {
  if (typeof base64 !== "string" || base64.trim().length === 0) {
    throw new ImportError("EMPTY_WORKBOOK");
  }

  let workbook: XLSX.WorkBook;

  try {
    workbook = XLSX.read(base64, { type: "base64" });
  } catch (error) {
    throw new ImportError("FILE_UNREADABLE", { cause: error });
  }

  const names = workbook.SheetNames;
  if (names.length === 0) throw new ImportError("EMPTY_WORKBOOK");

  const byName = new Map<string, SheetRow[]>();

  for (const name of names) {
    const worksheet = workbook.Sheets[name];
    if (!worksheet) continue;

    const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
      header: 1,
      raw: true,
      defval: null,
      blankrows: true,
    });

    byName.set(
      name,
      rows.map((cells, index) => ({ row: index + 1, cells })),
    );
  }

  return { byName, names };
}

export function assertRequiredSheets(sheets: ImportWorkbookSheets): void {
  for (const [index, name] of IMPORT_REQUIRED_SHEETS.entries()) {
    if (!sheets.byName.has(name)) {
      throw new ImportError("MISSING_SHEET", { details: name });
    }

    if (sheets.names[index] !== name) {
      throw new ImportError("INVALID_SHEET_ORDER", { details: name });
    }
  }
}

/**
 * Validates the row-1 title and the row-2 headers of a data sheet and returns
 * its data rows (from row 3).
 */
export function readDataSheet(
  sheets: ImportWorkbookSheets,
  name: string,
  kind: DataSheetKind,
): SheetRow[] {
  const rows = sheets.byName.get(name);
  if (!rows) throw new ImportError("MISSING_SHEET", { details: name });

  const titleText =
    typeof rows[0]?.cells[0] === "string" ? rows[0].cells[0].trim() : "";

  if (!titleText.startsWith(TITLE_BY_KIND[kind])) {
    throw new ImportError("INVALID_TITLE", { row: 1, details: name });
  }

  const header = normalizeHeaderRow(rows[1]?.cells ?? []);
  const allowed = buildAllowedHeaders(BASE_HEADERS_BY_KIND[kind]);

  if (!allowed.some((variant) => matchesHeader(variant, header))) {
    throw new ImportError("INVALID_HEADER", { row: 2, details: name });
  }

  return rows.slice(2).filter((row) => row.cells.some((cell) => !isBlank(cell)));
}

/** Optional sheets start with their header in row 1; data starts in row 2. */
export function readOptionalSheet(
  sheets: ImportWorkbookSheets,
  name: string,
  headers: readonly string[],
): SheetRow[] | null {
  const rows = sheets.byName.get(name);
  if (!rows) return null;

  const header = normalizeHeaderRow(rows[0]?.cells ?? []);

  if (!matchesHeader(headers, header)) {
    throw new ImportError("INVALID_HEADER", { row: 1, details: name });
  }

  return rows.slice(1).filter((row) => row.cells.some((cell) => !isBlank(cell)));
}
