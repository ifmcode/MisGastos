/**
 * Fixed XLSX contract. Sheet names and headers are Spanish by design and are
 * never routed through the translation namespaces: they are a data contract.
 */

/** Workbook contract version, written to the `Ajustes` sheet. */
export const EXPORT_FORMAT_VERSION = "1";

export const EXPORT_SHEET_NAMES = {
  expenses: "Gastos",
  incomes: "Ingresos",
  transfers: "Transferencias",
  wallets: "Carteras",
  categories: "Categorías",
  settings: "Ajustes",
} as const;

/** Row-1 title prefixes, mirroring the My Finance period export shape. */
export const EXPORT_TITLE_PREFIXES = {
  expense: "Lista de gastos para el período entre",
  income: "Lista de ingresos para el período entre",
  transfer: "Lista de transferencias para el período entre",
} as const;

export const EXPORT_MOVEMENT_HEADERS = [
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
  "Notas",
  "Id",
] as const;

export const EXPORT_TRANSFER_HEADERS = [
  "Fecha y hora",
  "Saliente",
  "Entrante",
  "Cantidad en divisa saliente",
  "Divisa saliente",
  "Cantidad en divisa entrante",
  "Divisa entrante",
  "Comentario",
  "Notas",
  "Id",
] as const;

export const EXPORT_WALLET_HEADERS = [
  "name",
  "type",
  "currency",
  "includeInTotal",
  "currentBalance",
  "archivedAt",
  "id",
] as const;

export const EXPORT_CATEGORY_HEADERS = ["name", "type", "id"] as const;

export const EXPORT_SETTINGS_HEADERS = ["key", "value"] as const;

/** Documented `Ajustes` keys, in the order the sheet writes them. */
export const EXPORT_SETTINGS_KEYS = {
  formatVersion: "formatVersion",
  exportedAt: "exportedAt",
  appVersion: "appVersion",
  preferredCurrency: "preferredCurrency",
  language: "language",
  theme: "theme",
  includeInTotalDefault: "includeInTotalDefault",
} as const;

/**
 * Fixed Spanish month names so the title never depends on the device locale
 * or `Intl`.
 */
export const SPANISH_MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;
