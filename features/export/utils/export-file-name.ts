import type { ExportScope } from "../types/export.types";
import type { ExportRangeBounds } from "./export-range";

const MAX_SLUG_LENGTH = 40;
const COMBINING_MARKS = /[\u0300-\u036f]/g;

/**
 * Lowercase, diacritic-free, dash-separated slug capped at 40 characters.
 * Returns an empty string when nothing usable is left.
 */
export function slugifyExportSegment(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug.slice(0, MAX_SLUG_LENGTH).replace(/-+$/g, "");
}

function buildScopeSlug(
  scope: ExportScope,
  walletName: string | undefined,
): string {
  if (scope.kind === "all") return "todas";

  const walletSlug = slugifyExportSegment(walletName ?? scope.walletId);
  return walletSlug.length > 0 ? walletSlug : "cuenta";
}

function buildRangeSlug(range: ExportRangeBounds): string {
  if (range.from !== null && range.to !== null) {
    return `${range.from}_${range.to}`;
  }
  if (range.from !== null) return `desde-${range.from}`;
  if (range.to !== null) return `hasta-${range.to}`;
  return "completo";
}

export interface ExportFileNameInput {
  accountName: string;
  scope: ExportScope;
  range: ExportRangeBounds;
  /** Display name of the selected wallet; its id is the fallback. */
  walletName?: string;
}

/** `misgastos-<account>-<scope>-<range>.xlsx`. */
export function buildExportFileName(input: ExportFileNameInput): string {
  const account = slugifyExportSegment(input.accountName) || "cuenta";
  const scope = buildScopeSlug(input.scope, input.walletName);
  const range = buildRangeSlug(input.range);

  return `misgastos-${account}-${scope}-${range}.xlsx`;
}
