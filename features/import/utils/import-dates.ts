import * as XLSX from "xlsx";

import { parseDateInput } from "@/shared/utils/date";

const ISO_DATETIME_PATTERN = /^(\d{4}-\d{2}-\d{2})(?:[T ].*)?$/;

/**
 * ISO date, ISO datetime or Excel serial (UTC, via SheetJS). Returns
 * `YYYY-MM-DD` or `null`.
 */
export function parseImportDate(value: unknown): string | null {
  if (typeof value === "number") return serialToIsoDate(value);

  if (typeof value !== "string") return null;

  const text = value.trim();
  if (text.length === 0) return null;

  if (/^\d+(\.\d+)?$/.test(text)) return serialToIsoDate(Number(text));

  const match = ISO_DATETIME_PATTERN.exec(text);
  return match ? parseDateInput(match[1]) : null;
}

function serialToIsoDate(serial: number): string | null {
  if (!Number.isFinite(serial) || serial <= 0) return null;

  const parsed = XLSX.SSF.parse_date_code(serial) as
    | { y?: number; m?: number; d?: number }
    | null;

  if (!parsed || !parsed.y || !parsed.m || !parsed.d) return null;

  const iso = `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(
    parsed.d,
  ).padStart(2, "0")}`;

  return parseDateInput(iso);
}
