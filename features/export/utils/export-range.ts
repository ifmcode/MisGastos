import { parseIsoDateToLocalDate } from "@/shared/utils/date";
import { SPANISH_MONTH_NAMES } from "../constants/export-layout";
import { ExportServiceError } from "./export.errors";
import type { ExportRange } from "../types/export.types";

/** Normalized request bounds: a bound is either a valid `YYYY-MM-DD` or null. */
export interface ExportRangeBounds {
  from: string | null;
  to: string | null;
}

/** Resolved period written in the sheet title; both sides are always present. */
export interface ExportPeriodBounds {
  from: string;
  to: string;
}

export function isValidExportDate(value: string): boolean {
  return parseIsoDateToLocalDate(value) !== null;
}

function normalizeBound(value: string | null): string | null {
  if (value === null) return null;

  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (!isValidExportDate(trimmed)) {
    throw new ExportServiceError("INVALID_RANGE");
  }

  return trimmed;
}

/**
 * Validates and normalizes the requested range. Both bounds are optional, but a
 * present bound must be a real `YYYY-MM-DD` date and `from` cannot exceed `to`.
 */
export function resolveExportRange(range: ExportRange): ExportRangeBounds {
  const from = normalizeBound(range.from);
  const to = normalizeBound(range.to);

  if (from !== null && to !== null && from > to) {
    throw new ExportServiceError("INVALID_RANGE");
  }

  return { from, to };
}

/** Drops an optional ISO datetime time part so comparisons stay per calendar day. */
export function toIsoDatePart(value: string): string {
  const separator = value.indexOf("T");
  return separator === -1 ? value : value.slice(0, separator);
}

/** Inclusive range check; a missing bound is unbounded. */
export function isDateInRange(date: string, bounds: ExportRangeBounds): boolean {
  const value = toIsoDatePart(date);

  if (bounds.from !== null && value < bounds.from) return false;
  if (bounds.to !== null && value > bounds.to) return false;

  return true;
}

/**
 * Resolves the period written in the title: the requested bounds win, and a
 * missing bound falls back to the earliest/latest exported record date.
 */
export function resolveExportPeriod(
  bounds: ExportRangeBounds,
  dates: readonly string[],
): ExportPeriodBounds {
  const validDates = dates
    .map(toIsoDatePart)
    .filter(isValidExportDate)
    .sort();

  const earliest = validDates.length > 0 ? validDates[0] : "";
  const latest = validDates.length > 0 ? validDates[validDates.length - 1] : "";

  return { from: bounds.from ?? earliest, to: bounds.to ?? latest };
}

/**
 * `2026-11-01` -> `1 de noviembre de 2026`. Fixed Spanish month names: the
 * workbook must not depend on the device locale.
 */
export function formatSpanishLongDate(isoDate: string): string {
  const date = parseIsoDateToLocalDate(toIsoDatePart(isoDate));
  if (date === null) return "";

  const month = SPANISH_MONTH_NAMES[date.getMonth()];
  return `${date.getDate()} de ${month} de ${date.getFullYear()}`;
}
