# TICKET-013 - Data Export and Migration Contract

**Type:** Feature
**Priority:** High
**Status:** ⏳ Pending
**Related:** PM-012; TICKET-002, TICKET-003, TICKET-006, TICKET-053, TICKET-054, TICKET-083
**Sprint:** V1 / Phase 8

## Description
Let the user export their account to an **XLSX** workbook, either for the whole account or for one wallet and for any free `desde`/`hasta` range, and generate a **PDF** of the same content only if a spike confirms it works on iOS, Android and web with large datasets. The workbook layout mirrors the real My Finance period export the owner supplied (`2026_12_02_13_51_54_195643.xlsx`), so one import adapter reads both files: the same three sheets, the same row-1 period title and the same Spanish row-2 headers, plus a few optional MisGastos sheets and two trailing columns. There is no user-facing JSON export and no CSV export. The internal, lossless backup is a different artifact owned by TICKET-054 and is never offered as "export". Shared and group data is never exported. The column contract lives in [`data-formats.md`](../development-notes/data-formats.md); the decision is recorded in [`2026-12-02-xlsx-export-and-internal-backup.md`](../development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md).

## Requirements
### Account data scope
- [ ] Cover wallets, movements (expenses and incomes), transfers, categories and account settings (preferred currency, language, theme preference and include-in-total defaults) and nothing else
- [ ] Offer a wallet scope selector: one wallet or all wallets, with **all wallets** as the default for a full export
- [ ] Include a transfer when either side matches the selected wallet, showing both wallet names, origin and destination; the **all wallets** scope includes every active and archived wallet
- [ ] Export each wallet's metadata: name, type, currency, `includeInTotal`, current balance and `archivedAt`
- [ ] Exclude shared expenses, settlements, groups, friends and every other user's data explicitly and by design, even when a movement is linked to a shared expense
- [ ] Document the exclusions in the user copy so the export is never mistaken for a full account backup

### Spreadsheet format (XLSX, required)
- [ ] Emit one XLSX workbook with the three mandatory sheets in this order: `Gastos`, `Ingresos` and `Transferencias`
- [ ] Write the period title in row 1 with the same shape as My Finance ("Lista de gastos/ingresos/transferencias para el período entre `<desde>` y `<hasta>`") and the column headers in row 2, with data from row 3 down
- [ ] Keep the Spanish header text and column order as a fixed contract, independent of the app language: `Fecha y hora`, `Categoría`, `Cuenta`, `Cantidad en la divisa predeterminada`, `Divisa predeterminada`, `Cantidad en la divisa de la cuenta`, `Divisa de la cuenta`, `Cantidad de la transacción en la divisa de la transacción`, `Divisa de la transacción`, `Etiquetas`, `Comentario` for `Gastos`/`Ingresos`, and `Fecha y hora`, `Saliente`, `Entrante`, `Cantidad en divisa saliente`, `Divisa saliente`, `Cantidad en divisa entrante`, `Divisa entrante`, `Comentario` for `Transferencias`
- [ ] Append the MisGastos-only trailing columns after the My Finance ones: `Notas` and `Id`; keep `Etiquetas` present and empty in `Gastos`/`Ingresos` because MisGastos has no tags
- [ ] Write only the wallet name in `Cuenta`/`Saliente`/`Entrante`, so the importer must also accept the `"<name> | <group>"` form and use the left side of the pipe
- [ ] Map amounts without any currency conversion: `Cantidad en la divisa de la cuenta` + `Divisa de la cuenta` carry the real amount and currency; fill `Cantidad en la divisa predeterminada` + `Divisa predeterminada` only when the movement currency equals the preferred currency and leave them empty otherwise; leave the third-currency transaction pair empty
- [ ] For transfers, fill the outgoing amount and currency and leave the incoming pair empty, because MisGastos transfers are single-currency
- [ ] Map `Comentario` from the movement concept and `Notas` from the optional notes; write dates as readable ISO (`YYYY-MM-DD` or ISO datetime) instead of Excel serial numbers
- [ ] Add the three **optional** MisGastos sheets after the mandatory ones: `Carteras` (name, type, currency, include-in-total, current balance, archived-at, id), `Categorías` (name, type, id) and `Ajustes` (key/value with `formatVersion`, `exportedAt`, `appVersion`, preferred currency, language, theme and include-in-total defaults)
- [ ] Keep the serializer and the layout validator as pure modules with colocated tests, and document the sheet and column contract in [`data-formats.md`](../development-notes/data-formats.md)

### PDF (conditional)
- [ ] Run a spike that generates the PDF with `expo-print` from HTML, with the same content as the XLSX, paginated, and confirms iOS, Android and web plus a large dataset
- [ ] Ship the PDF only if the spike passes; if it fails, document the limitation, defer the PDF and do not block V1
- [ ] Keep the PDF a read-only rendering: it is never an import source

### Delivery
- [ ] Let the user choose the wallet scope (one or all) and a free date range, where both bounds are optional and an empty range means the full history; never force a single month
- [ ] Share or save the generated file through the platform share sheet
- [ ] Use a clear file name that includes the account, the scope and the date range
- [ ] Handle large datasets without blocking the UI
- [ ] Add tests for the XLSX serialization, the fixed header contract and money and currency round-trips

## Acceptance Criteria
- [ ] Selecting one wallet exports only that wallet's movements and the transfers that touch it, and the file never contains another wallet's records
- [ ] The **all wallets** scope includes every active and archived wallet, all movements, all transfers, all categories and the account settings
- [ ] The workbook opens with exactly `Gastos`, `Ingresos` and `Transferencias` as its first three sheets, the period title in row 1 and the contracted headers in row 2
- [ ] The Spanish headers match the documented contract in `data-formats.md` even when the app language is English
- [ ] `Etiquetas` is present and empty in `Gastos`/`Ingresos`, and `Notas` and `Id` appear after the My Finance columns on all three data sheets
- [ ] A movement whose currency differs from the preferred currency leaves the default-currency pair empty and keeps the account-currency pair filled, with no conversion
- [ ] An arbitrary `desde`/`hasta` range (not a calendar month) exports exactly the movements and transfers inside it, and empty bounds export the full history
- [ ] The optional `Carteras`, `Categorías` and `Ajustes` sheets are present and `Ajustes` carries `formatVersion`, `exportedAt` and `appVersion`
- [ ] A PDF is produced only when the spike passes; otherwise the limitation is documented and no PDF requirement is claimed as done
- [ ] Shared expenses, settlements, groups and friends never appear in any output, for any scope
- [ ] Exported totals and rows match the on-screen data
- [ ] Concepts and notes with quotes, line breaks and non-ASCII characters survive the XLSX round-trip
- [ ] Empty ranges produce a clear message instead of an empty file
- [ ] No data from other users is included
- [ ] Export works on mobile and web, or the unsupported platform is clearly handled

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
