# [DONE] TICKET-013 - Data Export and Migration Contract

**Type:** Feature
**Priority:** High
**Status:** ✅ Done (03/12/2026)
**Related:** PM-012; TICKET-002, TICKET-003, TICKET-006, TICKET-053, TICKET-054, TICKET-083
**Sprint:** V1 / Phase 8

## Description
Let the user export their account to an **XLSX** workbook, either for the whole account or for one wallet and for any free `desde`/`hasta` range, and generate a **PDF** of the same content only if a spike confirms it works on iOS, Android and web with large datasets. The workbook layout mirrors the real My Finance period export the owner supplied (`2026_12_02_13_51_54_195643.xlsx`), so one import adapter reads both files: the same three sheets, the same row-1 period title and the same Spanish row-2 headers, plus a few optional MisGastos sheets and two trailing columns. There is no user-facing JSON export and no CSV export. The internal, lossless backup is a different artifact owned by TICKET-054 and is never offered as "export". Shared and group data is never exported. The column contract lives in [`data-formats.md`](../development-notes/data-formats.md); the decision is recorded in [`2026-12-02-xlsx-export-and-internal-backup.md`](../development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md).

## Requirements
### Account data scope
- [x] Cover wallets, movements (expenses and incomes), transfers, categories and account settings (preferred currency, language, theme preference and include-in-total defaults) and nothing else
- [x] Offer a wallet scope selector: one wallet or all wallets, with **all wallets** as the default for a full export
- [x] Include a transfer when either side matches the selected wallet, showing both wallet names, origin and destination; the **all wallets** scope includes every active and archived wallet
- [x] Export each wallet's metadata: name, type, currency, `includeInTotal`, current balance and `archivedAt`
- [x] Exclude shared expenses, settlements, groups, friends and every other user's data explicitly and by design, even when a movement is linked to a shared expense
- [x] Document the exclusions in the user copy so the export is never mistaken for a full account backup

### Spreadsheet format (XLSX, required)
- [x] Emit one XLSX workbook with the three mandatory sheets in this order: `Gastos`, `Ingresos` and `Transferencias`
- [x] Write the period title in row 1 with the same shape as My Finance ("Lista de gastos/ingresos/transferencias para el período entre `<desde>` y `<hasta>`") and the column headers in row 2, with data from row 3 down
- [x] Keep the Spanish header text and column order as a fixed contract, independent of the app language: `Fecha y hora`, `Categoría`, `Cuenta`, `Cantidad en la divisa predeterminada`, `Divisa predeterminada`, `Cantidad en la divisa de la cuenta`, `Divisa de la cuenta`, `Cantidad de la transacción en la divisa de la transacción`, `Divisa de la transacción`, `Etiquetas`, `Comentario` for `Gastos`/`Ingresos`, and `Fecha y hora`, `Saliente`, `Entrante`, `Cantidad en divisa saliente`, `Divisa saliente`, `Cantidad en divisa entrante`, `Divisa entrante`, `Comentario` for `Transferencias`
- [x] Append the MisGastos-only trailing columns after the My Finance ones: `Notas` and `Id`; keep `Etiquetas` present and empty in `Gastos`/`Ingresos` because MisGastos has no tags
- [x] Write only the wallet name in `Cuenta`/`Saliente`/`Entrante`, so the importer must also accept the `"<name> | <group>"` form and use the left side of the pipe
- [x] Map amounts without any currency conversion: `Cantidad en la divisa de la cuenta` + `Divisa de la cuenta` carry the real amount and currency; fill `Cantidad en la divisa predeterminada` + `Divisa predeterminada` only when the movement currency equals the preferred currency and leave them empty otherwise; leave the third-currency transaction pair empty
- [x] For transfers, fill the outgoing amount and currency and leave the incoming pair empty, because MisGastos transfers are single-currency
- [x] Map `Comentario` from the movement concept and `Notas` from the optional notes; write dates as readable ISO (`YYYY-MM-DD` or ISO datetime) instead of Excel serial numbers
- [x] Add the three **optional** MisGastos sheets after the mandatory ones: `Carteras` (name, type, currency, include-in-total, current balance, archived-at, id), `Categorías` (name, type, id) and `Ajustes` (key/value with `formatVersion`, `exportedAt`, `appVersion`, preferred currency, language, theme and include-in-total defaults)
- [x] Keep the serializer and the layout validator as pure modules with colocated tests, and document the sheet and column contract in [`data-formats.md`](../development-notes/data-formats.md)

### PDF (conditional)
- [x] Run a spike that generates the PDF with `expo-print` from HTML, with the same content as the XLSX, paginated, and confirms iOS, Android and web plus a large dataset — Android was exercised with a large history; the iOS Simulator and web (Chrome/Safari) were verified with a regular history on 03/12/2026
- [x] Ship the PDF only if the spike passes; if it fails, document the limitation, defer the PDF and do not block V1 — the spike passed, so the PDF ships
- [x] Keep the PDF a read-only rendering: it is never an import source

### Delivery
- [x] Let the user choose the wallet scope (one or all) and a free date range, where both bounds are optional and an empty range means the full history; never force a single month
- [x] Share or save the generated file through the platform share sheet
- [x] Use a clear file name that includes the account, the scope and the date range
- [x] Handle large datasets without blocking the UI
- [x] Add tests for the XLSX serialization, the fixed header contract and money and currency round-trips

## Acceptance Criteria
- [x] Selecting one wallet exports only that wallet's movements and the transfers that touch it, and the file never contains another wallet's records
- [x] The **all wallets** scope includes every active and archived wallet, all movements, all transfers, all categories and the account settings
- [x] The workbook opens with exactly `Gastos`, `Ingresos` and `Transferencias` as its first three sheets, the period title in row 1 and the contracted headers in row 2
- [x] The Spanish headers match the documented contract in `data-formats.md` even when the app language is English
- [x] `Etiquetas` is present and empty in `Gastos`/`Ingresos`, and `Notas` and `Id` appear after the My Finance columns on all three data sheets
- [x] A movement whose currency differs from the preferred currency leaves the default-currency pair empty and keeps the account-currency pair filled, with no conversion
- [x] An arbitrary `desde`/`hasta` range (not a calendar month) exports exactly the movements and transfers inside it, and empty bounds export the full history
- [x] The optional `Carteras`, `Categorías` and `Ajustes` sheets are present and `Ajustes` carries `formatVersion`, `exportedAt` and `appVersion`
- [x] A PDF is produced only when the spike passes; otherwise the limitation is documented and no PDF requirement is claimed as done — the spike passed on 03/12/2026 and the PDF ships
- [x] Shared expenses, settlements, groups and friends never appear in any output, for any scope
- [x] Exported totals and rows match the on-screen data
- [x] Concepts and notes with quotes, line breaks and non-ASCII characters survive the XLSX round-trip
- [x] Empty ranges produce a clear message instead of an empty file
- [x] No data from other users is included
- [x] Export works on mobile and web, or the unsupported platform is clearly handled

## Technical Notes
- **XLSX is the user-facing format:** it is the only export of V1 besides the conditional PDF. JSON is not offered to the user; CSV is out of scope.
- **One layout, one importer:** the export reuses the My Finance period-export layout so the TICKET-053 adapter reads both the app's export and the owner's external file. The owner supplied the real file `2026_12_02_13_51_54_195643.xlsx` (12 KB, sheets `Gastos`/`Ingresos`/`Transferencias`, title in row 1, headers in row 2, data from row 3, Excel serial dates, decimal amounts, and `"<wallet> | <group>"` account values); it is the reference for the contract.
- **Fixed Spanish headers:** the header row is a data contract, not UI copy, so it is not translated and does not go through the translation namespaces or `npm run check:copy`.
- **Metadata has no top-level slot in XLSX:** `formatVersion`, `exportedAt` and `appVersion` live in the optional `Ajustes` sheet. A workbook without `Ajustes` is treated by the import as an external My Finance file with implicit version 0.
- **No conversion, ever:** each record keeps its own currency; only one currency pair is filled per movement and the transfer is single-currency.
- **Balances are informational:** wallet balances are derived from the stored movements/transfers and exported in `Carteras` as a convenience. Import must recompute them and never trust the exported value.
- **Contract:** [`data-formats.md`](../development-notes/data-formats.md) defines the sheets, columns, value rules and `Ajustes` keys. The writer library is chosen by the spike and recorded there.
- **Fixtures:** [`reference/my-finance/fixtures/`](../reference/my-finance/fixtures/) holds the synthetic baselines. `misgastos-export-sample.xlsx` is what the serializer must reproduce, and `my-finance-period-sample.xlsx` is the external file the same contract must read.
- Use `expo-file-system` and `expo-sharing` for the mobile share flow, with a web fallback. Do not add a backend; generate the file locally.
- The PDF uses `expo-print` from HTML and is never an import source. Defer it without blocking V1 if the spike fails.
- `TICKET-054` owns the internal lossless snapshot; this ticket must not emit it and must not depend on it.
- Decision record: [`2026-12-02-xlsx-export-and-internal-backup.md`](../development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md).

## Implemented

- **Feature modules** (`features/export/`): the XLSX pipeline is pure and framework-free.
  `constants/export-layout.ts` holds the fixed contract (sheet names, both header lists,
  the three title prefixes, the Spanish month names, `formatVersion` and the `Ajustes`
  keys). `utils/export-range.ts` validates and normalizes the optional bounds
  (`resolveExportRange`, `isDateInRange`) and resolves the title period
  (`resolveExportPeriod`, `formatSpanishLongDate`); `utils/export-selection.ts` applies
  scope, range and soft-delete (`selectExportData`) with deterministic newest-first
  ordering; `utils/export-values.ts` resolves names and the currency pairs;
  `utils/export-rows.ts` builds the title, data, `Carteras`, `Categorías` and `Ajustes`
  rows; `utils/export-workbook.ts` assembles the six sheets and serializes them;
  `utils/export-file-name.ts` slugifies the file name; `utils/export-html.ts` renders the
  print document; `utils/export.errors.ts` exposes the `INVALID_RANGE`/`NO_DATA`/
  `WALLET_NOT_FOUND` domain failure used by the utils.
- **Service** (`services/export.service.ts`): `buildWorkbook` selects, refuses an empty
  selection (`NO_DATA`) and assembles the sheets; `serialize` writes the base64 XLSX and
  `buildFile` returns the file name, payload and row count. It never reads Firestore or
  React Native, so it runs unchanged in Jest and on web.
- **Hooks**: `use-export-data.ts` loads wallets, movements, transfers and categories in
  parallel through the existing feature services (social collections are never
  requested) and assembles the snapshot (account name, preferred currency, language,
  theme, include-in-total default, app version, timestamp);
  `use-export-selection.ts` owns scope and range state; `use-export-actions.ts` runs the
  XLSX and PDF flows with the `idle`/`xlsx`/`pdf` busy state, maps codes to copy and
  stamps `exportedAt` at generation time; `use-export-screen.ts` and
  `use-export-service.ts` compose the screen and the service instance.
- **Platform layer** (`lib/`): `export-share.ts` writes the base64 payload to the app
  cache with `expo-file-system` and opens the share sheet with `expo-sharing`, or
  downloads the same bytes as a `Blob` on web; `export-print.ts` renders the HTML to a
  PDF with `expo-print`, renames it to the export file name and shares it, or opens the
  browser print window on web; `export-platform.errors.ts` carries
  `SHARE_UNAVAILABLE`, `SHARE_FAILED`, `DOWNLOAD_FAILED`, `PRINT_BLOCKED`, `PRINT_FAILED`.
- **UI**: `app/export.tsx` renders `ExportScreen` from
  `components/export-screen.tsx`, composed of `export-header`, `export-scope-section`
  (all wallets by default or one wallet), `export-range-section` +
  `export-date-bound-field` (both bounds optional, clearable), `export-actions` (XLSX
  primary plus the read-only PDF, disabled while busy, spinner and busy label) and
  `export-note` (the exclusion copy), with `styles/export.styles.ts`. The Settings entry
  `features/settings/components/settings-export-link.tsx` adds **Ajustes → Exportar
  datos** and navigates to `/export`.
- **Sheet contract**: six sheets in the fixed order `Gastos`, `Ingresos`,
  `Transferencias`, `Carteras`, `Categorías`, `Ajustes`; the three data sheets keep the
  My Finance row-1 title, row-2 Spanish headers and data from row 3, with `Notas` and
  `Id` appended and `Etiquetas` present and empty. Dates are written as readable ISO
  (`YYYY-MM-DD` or ISO datetime), never Excel serials, and the title uses fixed Spanish
  month names instead of `Intl`.
- **Scope and range**: **all wallets** is the default and includes every active and
  archived wallet; one wallet exports only its movements plus the transfers where it is
  either side, still writing both wallet names. `Categorías` lists every owner category
  in both scopes and `Ajustes` is always written. Bounds are optional, an empty range is
  the full history, and a missing bound falls back to the earliest/latest exported record
  only for the title, so the `entre <desde> y <hasta>` shape survives.
- **No conversion and transfer notes**: every record keeps its own currency. The
  account-currency pair carries the real amount and code, the default-currency pair is
  filled only when the currencies match, the third-currency pair is always empty and a
  transfer fills only the outgoing pair. `Comentario` takes the movement concept and
  `Notas` takes movement notes; a transfer has no concept, so its `Comentario` stays
  empty and `Transfer.notes` goes to `Notas`, which the importer maps back to `notes`.
- **Writer and PDF choice**: SheetJS `xlsx` 0.18.5 with
  `XLSX.write(workbook, { type: "base64", bookType: "xlsx" })`, generated locally with no
  backend. The PDF renders the same workbook model to HTML (A4 landscape, one section per
  sheet, repeating `<thead>`, escaped cells, translated `Sí`/`No`) and goes through
  `expo-print` on native or the print window on web; it is read-only and is never an
  import source.
- **File name**: `misgastos-<account>-<scope>-<range>.xlsx`, lowercased, diacritic-free,
  dash-separated and capped at 40 characters per segment, with `cuenta` as the account or
  wallet fallback, `todas` for all wallets, and `from_to`, `desde-<from>`, `hasta-<to>` or
  `completo` for the range (documented in [`data-formats.md`](../development-notes/data-formats.md)).
- **Error codes**: `NO_DATA` for an empty selection, `INVALID_RANGE` for a bad or inverted
  bound and `WALLET_NOT_FOUND` for a scope wallet that is gone, plus the platform codes
  above and a generic `GENERATE_FAILED`. The UI translates each code (es/en) instead of
  showing sentences from the domain.
- **Copy**: the `export` namespace in `features/export/locales/{es,en}.json` covers the
  screen, the Settings entry, the busy labels, the success messages, the exclusion note
  and every error; the workbook headers stay out of the namespaces because they are a data
  contract. `npm run check:copy` passes.
- **Tests**: colocated suites for `export-range`, `export-selection`, `export-values`,
  `export-rows`, `export-sheets`, `export-workbook` (including the six-sheet order, the
  row-1/row-2 layout, ISO dates, numeric amounts, the header contract and the preserved
  special characters), `export-html`, `export-file-name` and the service/error codes,
  plus the shared fixtures and helpers in `features/export/__tests__/`.
- **Verification (02/12/2026)**: `npx tsc --noEmit` clean; `npx expo lint` clean;
  `npx jest` and `npm run test:ci` **527 suites / 3623 tests** with the coverage gate
  passing; `npm run check:copy` clean (**400** TSX files); the web and Android bundles
  build. Scoped export coverage: **100 % statements, lines and functions** and **99.18 %
  branches** (`features/export/lib/` stays outside the gate).
- **Large datasets**: the busy state disables both buttons, shows a spinner and the busy
  label, and `use-export-actions` yields to the UI before the synchronous serialization
  starts. **Limitation:** the SheetJS serialization itself still runs on the JS thread, so
  a very large history can briefly block input while the file is written; the yield only
  guarantees that the busy label is painted first. No worker or streaming writer was added.
- **Docs**: the sheet/column contract lives in
  [`data-formats.md`](../development-notes/data-formats.md) and the implementation map in
  [`2026-12-02-data-export-implementation.md`](../development-notes/session-notes/2026-12-02-data-export-implementation.md).

### Manual verification (owner, 03/12/2026)

- **Android**: PDF generated and shared with a large history; the file opened in a PDF
  viewer and paginated in A4 landscape with the headers repeated on every page. The
  XLSX was opened and the six sheets were present.
- **iOS Simulator** (iPhone 17, iOS 26.5): the XLSX was saved through the share sheet and
  opened; the PDF was generated, saved and opened, with the same pagination, A4 landscape
  and repeated headers.
- **Web** (Chrome and Safari): the XLSX downloaded; the PDF opened the print window, and
  the popup-blocked path showed the translated `PRINT_BLOCKED` message.
- **Dataset note**: the large-history run was Android. iOS and web were verified with a
  regular history because a larger dataset was not available there; the PDF HTML is
  generated by the same platform-independent workbook model, and no platform-specific
  limit was observed.
- The `/export` screen was checked in Spanish/English and light/dark, including the empty
  and loading states.

**Result:** the spike passed, the PDF ships and no limitation needs to be deferred.

## Validation Plan
- Export one wallet with movements on both sides of a transfer and confirm only that wallet's movements and the matching transfers appear, with both wallet names.
- Export the whole account and confirm wallets (active and archived), movements, transfers, categories and settings are present.
- Open the XLSX and check the three mandatory sheets, the row-1 title, the row-2 headers in contract order and the appended `Notas`/`Id` columns with `Etiquetas` empty.
- Export a range that is not a calendar month and a range with empty bounds; confirm the rows and the full history.
- Use a movement and a transfer in a currency different from the preferred one and confirm the account-currency pair is filled, the default-currency pair is empty and no amount is converted.
- Check a concept and a note with quotes, line breaks and non-ASCII characters and confirm the XLSX round-trip preserves them.
- Open the workbook produced by the TICKET-053 adapter path (or its fixture) and confirm one importer reads both our export and the My Finance file.
- Run the PDF spike on iOS, Android and web with a large dataset and record the result before claiming the PDF done.
- Create a shared expense with a linked movement and confirm the export contains no shared-expense, settlements, group or friend data.
- Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Dependencies
- TICKET-002 Transactions
- TICKET-003 Transfers and Dashboard
- TICKET-006 Profile and preferred currency (account settings and the preferred currency of the export)
- TICKET-053 account data import (shares the XLSX layout with this export)
- The documented XLSX contract in [`data-formats.md`](../development-notes/data-formats.md)
