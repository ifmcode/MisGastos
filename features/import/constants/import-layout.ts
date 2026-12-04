/**
 * Fixed XLSX import contract, shared with TICKET-013 and the My Finance period
 * export. Sheet names and headers are Spanish data, never translation copy.
 */

export const IMPORT_FORMAT_VERSION = 1;
export const IMPORT_MAX_FORMAT_VERSION = 1;

export const IMPORT_XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const IMPORT_XLSX_EXTENSION = ".xlsx";

export const IMPORT_SHEET_NAMES = {
  expenses: "Gastos",
  incomes: "Ingresos",
  transfers: "Transferencias",
  wallets: "Carteras",
  categories: "Categorías",
  settings: "Ajustes",
} as const;

export const IMPORT_REQUIRED_SHEETS = [
  IMPORT_SHEET_NAMES.expenses,
  IMPORT_SHEET_NAMES.incomes,
  IMPORT_SHEET_NAMES.transfers,
] as const;

export const IMPORT_TITLE_PREFIXES = {
  expense: "Lista de gastos para el período entre",
  income: "Lista de ingresos para el período entre",
  transfer: "Lista de transferencias para el período entre",
} as const;

/** My Finance columns, before the MisGastos `Notas`/`Id` appendages. */
export const IMPORT_MOVEMENT_BASE_HEADERS = [
  "Fecha y hora",
  "Categoría",
  "Cuenta",
  "Cantidad en la divisa predeterminada",
  "Divisa predeterminada",
  "Cantidad en la divisa de la cuenta",
  "Divisa de la cuenta",
  "Cantidad de la transacción en la divisa de la transacción",
  "Divisa de la transacción",
  "Etiquetas",
  "Comentario",
] as const;

export const IMPORT_TRANSFER_BASE_HEADERS = [
  "Fecha y hora",
  "Saliente",
  "Entrante",
  "Cantidad en divisa saliente",
  "Divisa saliente",
  "Cantidad en divisa entrante",
  "Divisa entrante",
  "Comentario",
] as const;

export const IMPORT_WALLET_HEADERS = [
  "name",
  "type",
  "currency",
  "includeInTotal",
  "currentBalance",
  "archivedAt",
  "id",
] as const;

export const IMPORT_CATEGORY_HEADERS = ["name", "type", "id"] as const;

export const IMPORT_SETTINGS_HEADERS = ["key", "value"] as const;

export const IMPORT_SETTINGS_KEYS = {
  formatVersion: "formatVersion",
  exportedAt: "exportedAt",
  appVersion: "appVersion",
  preferredCurrency: "preferredCurrency",
  language: "language",
  theme: "theme",
  includeInTotalDefault: "includeInTotalDefault",
} as const;

/** Writes are grouped so a partial failure report stays readable. */
export const IMPORT_WRITE_CHUNK_SIZE = 20;
