# [DONE] TICKET-053 - Account Data Import

**Type:** Feature
**Priority:** High
**Status:** ✅ Done (03/12/2026)
**Related:** TICKET-013, TICKET-054, TICKET-083
**Sprint:** V1 / Phase 8
**Scope:** V1.0 release — this ticket is not in the post-V1 backlog.

## Description
Let a signed-in user import an account from an **XLSX** workbook: either the export produced by TICKET-013 or the historical **My Finance** period export (`ru.innim.my_finance`, [Play Store](https://play.google.com/store/apps/details?id=ru.innim.my_finance&hl=es)). Both share the same layout, so one adapter reads them: three mandatory sheets `Gastos`, `Ingresos` and `Transferencias`, a period title in row 1, the contracted Spanish headers in row 2 and data from row 3, plus the optional `Carteras`, `Categorías` and `Ajustes` sheets. The adapter imports wallets, movements, transfers, categories and settings, and the same validation/preflight/write pipeline is reused by the TICKET-054 Drive restore through a second source that reads the internal lossless snapshot. Import is additive and explicit — nothing is written before the file is validated and the user confirms a preflight summary — and missing wallets or categories can be created or renamed on the way in. Shared, group and other users' data is never imported. There is no user-facing JSON import. The contract lives in [`data-formats.md`](../development-notes/data-formats.md).

## Requirements
### Reading and validating
- [x] Let the user pick an XLSX workbook produced by TICKET-013 or the My Finance period export through the share sheet or the file picker; the TICKET-054 Drive restore enters this same pipeline through the internal snapshot source
- [x] Validate that the three mandatory sheets `Gastos`, `Ingresos` and `Transferencias` exist, that row 1 is the period title, that row 2 carries the contracted Spanish headers in the documented order and that data starts in row 3; reject any other shape with a translated error code
- [x] Read the optional `Carteras`, `Categorías` and `Ajustes` sheets when present, and treat a workbook without `Ajustes` as the external My Finance source with implicit `formatVersion` 0
- [x] When `Carteras` is present, apply the wallet metadata (`type`, `currency`, `includeInTotal`, `archivedAt`); when it is absent (My Finance file), create each wallet from its movements with the currency of the account pair (falling back to the default pair) and the default `other` type, and never invent a currency, convert an amount or guess an archive state
- [x] Show the `Ajustes` values (preferred currency, language, theme, include-in-total defaults) in the preflight and apply them only after the explicit confirmation, letting the user skip them; never overwrite the current profile silently
- [x] Validate the internal integrity (wallet and category references, transfer and movement currency consistency, valid money values, unique ids when the `Id` column is present) before writing anything
- [x] Reject a newer or unsupported `formatVersion`, an unknown sheet layout and malformed money with a translated error code, and never partially write on validation failure
- [x] Parse dates accepting both ISO (`YYYY-MM-DD` or ISO datetime) and Excel serial numbers
- [x] Parse amounts preferring the account-currency pair (`Cantidad en la divisa de la cuenta` + `Divisa de la cuenta`) and falling back to the default-currency pair (`Cantidad en la divisa predeterminada` + `Divisa predeterminada`) when the account pair is empty; never convert between currencies
- [x] Accept `Cuenta`/`Saliente`/`Entrante` values with or without the `"<name> | <group>"` suffix, using the left side of the pipe as the wallet name
- [x] Map `Comentario` to `concept` and `Notas` to the optional `notes`; ignore `Etiquetas` because MisGastos has no tags
- [x] For transfers, read the outgoing amount and currency, ignore the empty incoming pair and warn when an incoming amount is present and differs from the outgoing one
- [x] Keep the parser and the validator pure modules with colocated tests, and read the layout from the documented contract instead of a second format
- [x] Keep the reading layer behind a source seam: the XLSX workbook (TICKET-013 export and My Finance file) is the first source and the TICKET-054 internal snapshot is the second source, used only by the Drive restore; a new adapter must not change the validation or write pipeline

### Preflight and confirmation
- [x] Show a preflight summary before any write: wallets, categories, movements, transfers, skipped items and conflicts, with counts the user can compare against the file
- [x] Require an explicit confirmation before writing; a cancelled preflight writes nothing
- [x] Ask before creating a missing wallet or category, with an editable name step for each imported wallet and category so it can be renamed before it is created
- [x] Resolve collisions by explicit choice (reuse the existing record, rename on import or skip the item) for both same-name and same-id cases, and never merge silently

### Writing
- [x] Assign every imported record to the current signed-in owner, ignoring any owner field in the file
- [x] Never import shared expenses, settlements, groups, friends or any other user's data, even when the file contains such entries
- [x] Recompute wallet balances from the imported movements and transfers and, when `Carteras` is present, compare them with the exported balance, warning on a mismatch and never overwriting a balance silently
- [x] Make the import idempotent: use the `Id` column when present, otherwise derive a deterministic fingerprint `(date, type, amount, currency, wallet name, category name, concept)` plus an import id, and document the duplicate caveat for external rows without an id
- [x] Batch the writes, report partial failures with the affected counts and keep the already-written records consistent
- [x] Never offer a destructive "replace account" action in this ticket
- [x] Keep loading, progress, error and success states, es/en copy, dark mode and accessibility, and pass `npm run check:copy`
- [x] Add colocated tests for a version mismatch, unknown fields, duplicate names, invalid money and a partial failure

## Acceptance Criteria
- [x] A valid TICKET-013 XLSX import creates the wallets, categories, movements, transfers and settings, and the recomputed totals match the file
- [x] The My Finance period export (`Gastos`/`Ingresos`/`Transferencias`, no `Ajustes`) maps into the same import model and imports the owner's wallets, categories, movements and transfers with matching totals
- [x] A workbook with a missing sheet or a mutated header is rejected with a translated code and nothing is written
- [x] ISO dates and Excel serial dates both import to the correct day, and the account-currency pair wins over the default-currency pair without any conversion
- [x] A `Cuenta` value of the form `"BBVA | Diario"` resolves to the wallet `BBVA`, and the same file with a plain `"BBVA"` resolves identically
- [x] A My Finance workbook without `Carteras`/`Ajustes` creates its wallets with the currency of their movements and the default `other` type, and changes no setting
- [x] The `Ajustes` values appear in the preflight, apply only on confirmation and can be skipped without touching the current profile
- [x] A movement that references a missing wallet or category is offered for creation with an editable name, and skipping it removes the record from the imported counts
- [x] A duplicate (same name or same id) is resolved by reuse, rename or skip without losing data
- [x] An invalid file or a newer `formatVersion` is rejected with a translated code and nothing is written
- [x] Shared, group and friend data and any other user's data never appear after an import
- [x] Importing the same XLSX twice leaves the same record count, and an external row without `Id` is matched by its fingerprint
- [x] A partial failure reports the affected records and leaves the account consistent
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass

## Implemented
- **Reading (`features/import/`):** one XLSX adapter reads both the TICKET-013 export and the My Finance period export. The three mandatory sheets `Gastos`/`Ingresos`/`Transferencias` carry a period title in row 1, the fixed Spanish headers in row 2 and data from row 3; `Carteras`, `Categorías` and `Ajustes` are optional. Dates are accepted as ISO or as Excel serial numbers. A `"<name> | <group>"` account value resolves to the wallet name. Amounts prefer the account-currency pair and fall back to the default-currency pair; nothing is converted. `Comentario` maps to `concept`, `Notas` to `notes` and `Etiquetas` is ignored. An incoming transfer amount that differs from the outgoing one raises a warning. A workbook without `Ajustes` is the external source with implicit `formatVersion` 0; a newer version, a missing sheet, a mutated header and malformed money are rejected with translated codes and no write.
- **Second source seam (TICKET-054):** a restore-only internal snapshot source (JSON, integer cents, top-level `formatVersion`/`exportedAt`/`appVersion`) feeds the same validation, preflight and write pipeline. There is no JSON import in the UI.
- **Validation, preflight and plan:** pure validator, preflight and plan modules produce the counts, the settings preview, the editable names for new wallets and categories and an explicit `reuse`/`rename`/`skip` choice per conflict. Idempotency uses the `Id` column and a deterministic fingerprint as fallback, with the duplicate caveat documented. Writes are chunked and partial failures are reported with counts.
- **Balance policy:** a new wallet derives its opening from `Carteras.currentBalance` (`opening = balance − net`) when possible; otherwise only chronological outgoing transfers force an opening. A negative derived opening falls back and warns, expenses alone never invent an opening, and reused wallets are never re-based but warn with the stored balance and the imported net.
- **Currency consistency:** movements and transfers whose currency is inconsistent are marked `blocked` in preflight and skipped, never converted; the internal snapshot stays strict.
- **Soft-deleted rows:** when an imported `Id` belongs to a soft-deleted movement or transfer (the app's normal delete is logical), the import restores that document with a revision bump and `deletedAt: null`, reapplying its wallet effect instead of failing the Firestore revision rules. The normal create path is unchanged.
- **Deliberate deviation — online writes:** the import writes directly through the existing Firestore repositories instead of the offline outbox, because the outbox validates against the local wallet and category rows and a bulk file would half-apply. The next sync pull fills the cache.
- **Settings:** `Ajustes` are opt-in. Preferred currency, language and theme apply only after confirmation, and `includeInTotalDefault` is informational as documented in [`data-formats.md`](../development-notes/data-formats.md).
- **UI:** `/import` is reached from **Ajustes → Importar datos**, with the native file picker and a web input fallback. It shows the preflight summary, the settings apply/skip step, editable names, conflict resolution, warnings and balance warnings, progress and the partial-failure result, in es/en, with dark mode and accessibility. No JSON import; the picker is the only entry (the ticket allowed the share sheet or the picker).
- **XLSX library:** the public npm registry stops at `xlsx@0.18.5`; the maintained fixes live in the SheetJS CDN. The ticket evaluated the CDN release and pinned `xlsx@0.20.3` from `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` in `package.json`/`package-lock.json`, so the exporter and the external-workbook reader share the patched build. The reader extracts cell values only and never evaluates formulas or macros.
- **Verification (03/12/2026):** `npx tsc --noEmit` and `npx expo lint` clean; `npx jest --coverage` **547 suites / 3778 tests** with global coverage **96.77 / 90.66 / 97.75 / 97.75**; `npm run check:copy` **417 TSX** files; `expo export` succeeds on web and Android. Import tests are 20 suites / 151 tests, including the fixture pipeline and double-import idempotency.
- **Review:** a read-only review found one blocker (an invented opening could create funds) and three majors (expense-driven opening, reused-wallet balance and cross-currency guaranteed failures); all were fixed. The manual physical-device checklist remains an owner follow-up, not an open code requirement.
- Session note: [`2026-12-03-data-import-implementation.md`](../development-notes/session-notes/2026-12-03-data-import-implementation.md).

## Technical Notes
- **One layout, two sources:** the parser/validator reads the XLSX contract documented in [`data-formats.md`](../development-notes/data-formats.md), which is shared with TICKET-013 and the My Finance file. A second, separate My Finance-only adapter is not acceptable.
- **Metadata lives in `Ajustes`:** XLSX has no top-level version field, so `formatVersion`, `exportedAt` and `appVersion` are read from the optional `Ajustes` sheet. A workbook without it is the external My Finance source with implicit version 0.
- **Internal snapshot source:** TICKET-054 owns a lossless internal snapshot with a top-level `formatVersion`/`exportedAt`/`appVersion` and the wallets/movements/transfers/categories/settings collections in integer cents. Its restore uses this ticket's validation, preflight, confirmation and write pipeline behind the same source seam; it is restore-only and is never offered as an export.
- **Integer cents at the boundary:** XLSX stores decimals with the real amount and currency; the import converts to integer cents at the boundary and keeps decimals only for display and writing.
- **Balances are derived, not trusted:** the exported `Carteras` balance is compared against the recomputed value and mismatches are reported as a warning, because the movements and transfers are the source of truth.
- **Missing metadata falls back safely:** without `Carteras` the wallet currency comes from the movement's `Divisa de la cuenta` and the type defaults to `other`; without `Ajustes` the profile is left untouched. Settings are never applied silently, and both decisions are listed in the preflight.
- **Idempotency:** use the `Id` column when present. External My Finance rows have no id, so the fingerprint is the fallback; identical rows (same date, type, amount, currency, wallet, category and concept) are indistinguishable and can collapse, which is a documented caveat.
- **Firestore limits:** `runTransaction` and `writeBatch` cap the number of operations per commit, so the import chunks its writes and reports per chunk; a failure never leaves a wallet without its movements.
- **No backend:** the file is parsed and written on the device through the existing repositories and rules; no Cloud Function and no server-side staging.
- Decision record: [`2026-12-02-xlsx-export-and-internal-backup.md`](../development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md).

## Validation Plan
- Use the committed fixtures in `docs/project/reference/my-finance/fixtures/` as the baseline: `my-finance-period-sample.xlsx` (external, serial dates, no `Ajustes`) and `misgastos-export-sample.xlsx` (app export with metadata sheets), and confirm the parsed counts and values before adding more cases.
- Export a full account from TICKET-013, delete some records, import the workbook and confirm the wallets, categories, movements, transfers and settings are restored with matching totals.
- Import the owner's My Finance file, including at least one `"<wallet> | <group>"` account value and an Excel serial date, and confirm the wallet, category, movement and transfer counts and totals against the source.
- Mutate a header, remove a mandatory sheet and add a newer `formatVersion` in `Ajustes`; confirm each is rejected with a translated code and no write.
- Import a workbook with a movement pointing at a missing wallet and category, rename them in the preflight and confirm the records land on the new names.
- Import a workbook whose wallet name already exists and repeat with a colliding `Id`; resolve as reuse, rename and skip and confirm no data loss in each case.
- Import the same workbook twice and confirm the record count does not change; repeat with an external workbook without `Id` and confirm the fingerprint match and the documented caveat.
- Add shared, group and friend entries to the fixture and confirm they never appear after the import.
- Force a partial failure and confirm the report and the consistency.
- Restore a TICKET-054 internal snapshot through the same pipeline and confirm the version check, preflight and confirmation behave as in the XLSX path.
- Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Dependencies
- TICKET-013 account data export (produces the XLSX workbook and shares its layout)
- TICKET-054 Google Drive backup (its internal snapshot restore reuses this import pipeline)
- The XLSX contract in [`data-formats.md`](../development-notes/data-formats.md)
