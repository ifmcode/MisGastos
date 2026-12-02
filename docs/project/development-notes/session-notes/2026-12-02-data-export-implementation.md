# Data export implementation (TICKET-013)

**Date:** 02/12/2026
**Scope:** TICKET-013 — XLSX export, conditional PDF rendering, export screen and tests
**Status:** XLSX and the PDF rendering implemented; the manual iOS/Android/web PDF spike
is still pending and will be run by the owner. The ticket stays open.
**Contract:** `docs/project/development-notes/data-formats.md`
**Decision record:** [`2026-12-02-xlsx-export-and-internal-backup.md`](2026-12-02-xlsx-export-and-internal-backup.md)

## Context

The 02/12/2026 decision record moved the user-facing export from a JSON snapshot to an
XLSX workbook that mirrors the My Finance period export, with a conditional PDF and a
free `desde`/`hasta` range. This session built that export end to end: the pure workbook
builder, the PDF rendering over the same model, the platform delivery, the screen and the
tests. It did not close the ticket, because the PDF spike requires physical devices and
web browsers and remains the owner's manual step.

## Decisions

### 1. SheetJS `xlsx` 0.18.5 writes the workbook

`XLSX.write(workbook, { type: "base64", bookType: "xlsx" })` produces the bytes with no
backend and no conversion service. The library bundles on web and on Android with Hermes
without Node polyfills, so one writer serves every platform; only the delivery differs.

### 2. The PDF renders the same workbook model through `buildExportHtml`

`expo-print` receives HTML generated from the workbook, not from a second serializer: A4
landscape, one section per sheet, a repeating `<thead>` so headers survive pagination,
escaped cells and translated `Sí`/`No` for booleans. Native goes print → share sheet
(`expo-sharing`); web opens the print window. The PDF is a read-only rendering and is
never an import source.

### 3. Open bounds in the title fall back to the exported data

The requested bounds win; an empty bound falls back to the earliest/latest exported record
date, so the My Finance `entre <desde> y <hasta>` shape always holds. Month names are a
fixed Spanish list, never `Intl` or the device locale, because the title is part of the
data contract, not UI copy.

### 4. Scope is one wallet or all wallets, with fixed lookup sheets

`Carteras` lists only the selected wallet in the one-wallet scope; a transfer is included
when either side matches and both wallet names are still written. `Categorías` lists every
owner category in both scopes (it is a lookup sheet), and `Ajustes` is always present.

### 5. Transfers keep their notes in `Notas`

`Transfer` has no concept field, so `Comentario` stays empty and `Transfer.notes` is
written into `Notas`, the column the importer maps back to `notes`. Movement concepts
keep `Comentario` and movement notes keep `Notas`, so both survive the round-trip
without changing column.

### 6. Refusals are codes, not empty files

When the three data sheets would all be empty the service returns `NO_DATA` and the UI
shows a translated message instead of writing an empty file. `INVALID_RANGE` and
`WALLET_NOT_FOUND` complete the code set in `features/export/utils/export.errors.ts`;
the screen translates them.

### 7. One name for both formats

`misgastos-<account>-<scope>-<range>.xlsx`, lowercased, diacritic-free, dash-separated and
capped per segment; the PDF reuses the name with `.pdf`.

## Implementation

- `features/export/constants/export-layout.ts`: sheet names, Spanish headers and column
  order — the fixed contract.
- `features/export/types/export.types.ts`: workbook, sheet, cell and selection types.
- `features/export/utils/`: pure modules with colocated tests —
  `export-range.ts` (bound parsing and title fallback), `export-selection.ts` (scope
  filtering, transfer inclusion), `export-rows.ts` (movement/transfer rows),
  `export-values.ts` (money, dates, currency pairs), `export-workbook.ts` (sheet
  assembly), `export-html.ts` (PDF HTML), `export-file-name.ts` and
  `export.errors.ts` (`NO_DATA`, `INVALID_RANGE`, `WALLET_NOT_FOUND`), kept in the
  pure layer so the utils never depend on a service.
- `features/export/services/`: `export.service.ts` (load, validate, build, deliver) with
  its colocated tests.
- `features/export/lib/`: platform glue outside the coverage gate — `export-share.ts`
  (cache file + share sheet on native, `Blob` download on web), `export-print.ts`
  (`printToFileAsync` + share on native, print window on web) and
  `export-platform.errors.ts`.
- `features/export/hooks/`: `use-export-screen.ts`, `use-export-data.ts`,
  `use-export-selection.ts`, `use-export-actions.ts`, `use-export-service.ts`.
- `features/export/components/` and `features/export/styles/export.styles.ts`: screen,
  header, scope and range sections, date-bound field, actions and the exclusions note.
- `features/export/locales/{es,en}.json`: the `export` namespace; no literal copy.
- `app/export.tsx` plus the private `export` segment in
  `features/auth/components/auth-navigator.tsx`; entry point `SettingsExportLink` in
  `features/settings/components/settings-export-link.tsx`.

## Verification

- `npx jest`: **527 suites / 3623 tests** pass.
- `npx tsc --noEmit`, `npx expo lint` and `npm run check:copy`: clean.
- Scoped coverage for `features/export`: **100 % statements, lines and functions**, and
  **99.18 % branches** (the only uncovered branch is in `export-html.ts`). The coverage
  gate does not collect `features/export/lib/` (platform glue), per `jest.config.js`.
- `npx expo export --platform web` and `npx expo export --platform android` both
  succeed, so the `xlsx` bundle resolves on web and on Hermes.

## Pending manual spike

### Review follow-up

The read-only review caught two contract issues that were fixed before closing the
implementation: wallet names in both `Transferencias` columns now resolve against the
whole wallet snapshot (the `Carteras` sheet stays scope-bound), and transfer notes stay in
`Notas` with `Comentario` empty. The domain error moved to the pure layer
(`utils/export.errors.ts`) so utils do not import services, and the load-error copy now
mentions the connection.

The owner runs this before the PDF requirement is claimed as done:

1. **Native share sheet**: iOS and Android, export the XLSX, open it in Excel or Numbers
   with a large dataset and confirm the sheets, title, headers and columns.
2. **Native PDF**: `printToFileAsync` → share the PDF, confirm the page count, A4
   landscape and the repeated headers across pages.
3. **Web**: Chrome and Safari download the XLSX; the print window opens for the PDF, and
   the popup-blocked path shows its fallback message.
4. **One wallet with a transfer**: export a wallet that is the origin and then the
   destination of a transfer; only that wallet's movements and the matching transfers
   appear, with both names.
5. **All wallets with an archived wallet**: the archived wallet and its movements are
   present in `Carteras` and the data sheets.
6. **Range**: a non-month range exports exactly its rows; an empty range exports the full
   history; an empty result shows the translated `NO_DATA` message and writes no file.
7. **Escaping**: quotes, line breaks and non-ASCII characters in a concept and a note
   survive both XLSX and PDF.
8. **Exclusions**: with a shared expense, settlement, group and friend present, no such
   data appears in any output.
9. **Copy and theme**: `es`/`en` and light/dark, including accessibility labels; the
   Spanish workbook headers stay Spanish in English.

Result and any limitation belong in
`docs/project/development-notes/data-formats.md` and in a ticket update.

## Related

- [`TICKET-013-FUTURE-DATA-EXPORT.md`](../../tickets/TICKET-013-FUTURE-DATA-EXPORT.md)
- [`data-formats.md`](../data-formats.md) — sheet, column and value contract
- [`2026-12-02-xlsx-export-and-internal-backup.md`](2026-12-02-xlsx-export-and-internal-backup.md)
  — decision record
- [`test-guide.md` §15](../../testing/test-guide.md#15-data-export-ticket-013) — manual
  checklist
