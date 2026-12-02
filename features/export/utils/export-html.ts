import { EXPORT_SHEET_NAMES } from "../constants/export-layout";
import type {
  ExportCell,
  ExportSheet,
  ExportWorkbook,
} from "../types/export.types";

/** Translated labels for the boolean cells of `Carteras` and `Ajustes`. */
export interface ExportHtmlLabels {
  trueLabel?: string;
  falseLabel?: string;
}

/** Sheets whose first row is the period title and whose second row is headers. */
const TITLED_SHEETS = new Set<string>([
  EXPORT_SHEET_NAMES.expenses,
  EXPORT_SHEET_NAMES.incomes,
  EXPORT_SHEET_NAMES.transfers,
]);

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const PRINT_STYLES = [
  "@page{size:A4 landscape;margin:12mm;}",
  "*{box-sizing:border-box;}",
  'body{margin:0;background:white;color:black;font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:9pt;}',
  "h1{margin:0 0 4px;font-size:14pt;}",
  ".period{margin:0 0 8px;font-size:10pt;}",
  ".sheet{page-break-after:always;break-after:page;}",
  ".sheet:last-child{page-break-after:auto;break-after:auto;}",
  "table{width:100%;border-collapse:collapse;}",
  "thead{display:table-header-group;}",
  "tr{page-break-inside:avoid;break-inside:avoid;}",
  "th,td{border:1px solid black;padding:3px 4px;text-align:left;vertical-align:top;word-break:break-word;}",
  "th{font-weight:600;}",
].join("");

/** Escapes markup characters and turns line breaks into `<br>`. */
export function escapeExportHtml(value: string): string {
  return value
    .replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character)
    .replace(/\r\n|\r|\n/g, "<br>");
}

/** Renders one AOA cell; booleans use the caller's translated labels. */
export function formatExportCell(
  cell: ExportCell,
  labels: ExportHtmlLabels = {},
): string {
  if (cell === null) return "";

  if (typeof cell === "boolean") {
    const label = cell ? labels.trueLabel ?? "true" : labels.falseLabel ?? "false";
    return escapeExportHtml(label);
  }

  return escapeExportHtml(String(cell));
}

function renderHeadRow(
  row: readonly ExportCell[] | undefined,
  labels: ExportHtmlLabels,
): string {
  if (!row) return "";

  const cells = row
    .map((cell) => `<th scope="col">${formatExportCell(cell, labels)}</th>`)
    .join("");

  return `<thead><tr>${cells}</tr></thead>`;
}

function renderBodyRows(
  rows: readonly (readonly ExportCell[])[],
  labels: ExportHtmlLabels,
): string {
  if (rows.length === 0) return "";

  const body = rows
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td>${formatExportCell(cell, labels)}</td>`)
          .join("")}</tr>`,
    )
    .join("");

  return `<tbody>${body}</tbody>`;
}

function renderSheet(sheet: ExportSheet, labels: ExportHtmlLabels): string {
  const titled = TITLED_SHEETS.has(sheet.name);
  const title = titled ? sheet.rows[0]?.[0] : null;
  const headerRow = titled ? sheet.rows[1] : sheet.rows[0];
  const dataRows = titled ? sheet.rows.slice(2) : sheet.rows.slice(1);
  const titleHtml =
    typeof title === "string" && title.trim().length > 0
      ? `<p class="period">${escapeExportHtml(title)}</p>`
      : "";

  return [
    '<section class="sheet">',
    `<h1>${escapeExportHtml(sheet.name)}</h1>`,
    titleHtml,
    `<table>${renderHeadRow(headerRow, labels)}${renderBodyRows(dataRows, labels)}</table>`,
    "</section>",
  ].join("");
}

/**
 * Paginated, print-ready HTML of a whole workbook: one section per sheet, a
 * repeating `<thead>`, A4 landscape and rows kept together across pages.
 */
export function buildExportHtml(
  workbook: ExportWorkbook,
  labels: ExportHtmlLabels = {},
): string {
  const sections = workbook.sheets
    .map((sheet) => renderSheet(sheet, labels))
    .join("");

  return [
    "<!DOCTYPE html>",
    '<html lang="es">',
    "<head>",
    '<meta charset="utf-8" />',
    `<title>${escapeExportHtml(workbook.fileName)}</title>`,
    `<style>${PRINT_STYLES}</style>`,
    "</head>",
    `<body>${sections}</body>`,
    "</html>",
  ].join("");
}
