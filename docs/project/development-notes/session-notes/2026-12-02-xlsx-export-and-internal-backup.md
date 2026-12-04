# XLSX export and internal backup (decision record)

**Date:** 02/12/2026
**Scope:** docs only — TICKET-013, TICKET-053 and TICKET-054 redefined
**Status:** decided; implemented and closed in TICKET-013 on 03/12/2026

## Context

The owner supplied the real My Finance files, which replaced the assumptions of
the 17/11 decision with a concrete format:

- `2026_12_02_13_51_54_195643.xlsx` (12 KB): a **period** export with three sheets
  `Gastos`, `Ingresos` and `Transferencias`, a title in row 1 ("Lista de
  gastos/ingresos/transferencias para el período entre …"), headers in row 2 and
  data from row 3. Account values look like `"BBVA | Diario"` (wallet + My Finance
  group), dates are Excel serial numbers and amounts are decimals.
- `2026_12_02_13_55_20_694072.mmbackup` (5.5 MB): a ZIP with an 8-byte prefix that
  contains `MyFinance.db`, a full SQLite database (accounts, balances, categories,
  ~3901 transactions, ~715 transfers, tags, rates, profile). It is a complete
  restorable account backup, not a readable export.

My Finance therefore offers two different artifacts: a readable, month-bound
spreadsheet for humans and a lossless, internal archive for restore. The export
contract had been designed around a JSON snapshot that tried to be both, and the
real files showed that this is the wrong split.

## Decisions

### 1. The user-facing export is XLSX, with a conditional PDF (TICKET-013, V1 Phase 8)

- XLSX is the only required format. There is no JSON export for the user and CSV
  is out of scope.
- A PDF may be added after a spike with `expo-print` from HTML over the same
  content; iOS, Android, web and a large dataset must all pass. If the spike
  fails, the limitation is documented and the PDF is deferred without blocking V1.
- The PDF is a rendering only and never an import source.

### 2. The date range is free (TICKET-013)

- The user picks `desde`/`hasta` freely, both optional; empty bounds mean the whole
  history.
- My Finance forces one month; we explicitly do not. The existing one-wallet /
  all-wallets selector stays.

### 3. The workbook mirrors the My Finance layout so one adapter reads both

- Same three mandatory sheets (`Gastos`, `Ingresos`, `Transferencias`), same row-1
  title shape and the same Spanish row-2 headers in the same order. The header
  text is a fixed contract, independent of the app language.
- `Notas` and `Id` are appended after the My Finance columns. `Etiquetas` stays
  present and empty because MisGastos has no tags.
- `Cuenta`/`Saliente`/`Entrante` carry only the wallet name; the importer accepts
  the `"<name> | <group>"` form and uses the left side.
- Amount mapping without conversion: the account-currency pair carries the real
  amount and currency; the default-currency pair is filled only when the movement
  currency equals the preferred currency; the third-currency pair stays empty. The
  import prefers the account pair and falls back to the default pair.
- Transfers fill the outgoing pair and leave the incoming pair empty; the import
  warns when an incoming amount differs.
- The export writes ISO dates; the importer accepts ISO and Excel serial numbers.
- Three **optional** MisGastos sheets follow the mandatory ones: `Carteras`,
  `Categorías` and `Ajustes` (key/value).

### 4. Version metadata lives in `Ajustes`

- XLSX has no top-level version field, so `formatVersion`, `exportedAt` and
  `appVersion` go into the `Ajustes` sheet with the preferred currency, language,
  theme and include-in-total defaults.
- A workbook without `Ajustes` is the external My Finance source with implicit
  `formatVersion` 0.

### 5. The backup is a separate internal artifact (TICKET-054, post-V1)

- TICKET-054 owns a lossless, versioned, internal snapshot (JSON internally) with
  top-level `formatVersion`/`exportedAt`/`appVersion` and the wallets, movements,
  transfers, categories and settings collections in integer cents.
- It follows the `.mmbackup` idea — one self-contained file that restores the whole
  account — but not its format. It is not the user export and is never offered as
  "export".
- Fixed name in the user's Drive app folder, one file updated in place, manual on
  demand, no history, restore through the TICKET-053 pipeline.
- Shared, group and friend data stays excluded; the social-history gap is an open
  question, not a scope change.

### 6. Import reads the XLSX, and the snapshot only through the restore (TICKET-053)

- One adapter reads our export and the My Finance file because they share the
  layout. There is no user-facing JSON import.
- The TICKET-054 snapshot is the second source, used only by the Drive restore,
  behind the same source seam: the validation, preflight and write pipeline do not
  change.

### 7. Idempotency has an explicit caveat

- Use the `Id` column when present.
- Otherwise derive a deterministic fingerprint `(date, type, amount, currency,
  wallet name, category name, concept)` plus an import id.
- External rows keep no identifier, so genuinely identical rows collapse. This is
  documented in `data-formats.md` instead of hidden.

## Alternatives considered

- **Keeping the JSON snapshot as the user export.** Rejected: a spreadsheet is
  what the user can open and what My Finance already produces; a JSON file is not
  a product artifact and forced a second format for the migration.
- **Adding CSV now.** Rejected: it is a third serialization with its own escaping
  and date-format problems, and nobody asked for it. XLSX covers the readability
  need.
- **Forcing a single month like My Finance.** Rejected: the month bound is a
  limitation of their UI, not a requirement; a free range costs nothing.
- **Using an XLSX workbook as the backup format.** Rejected: a spreadsheet is lossy
  for restore (types, nullable notes, ids, settings) and cannot be trusted as the
  whole-account archive.
- **A second, My Finance-only adapter.** Rejected: two adapters would drift in
  headers, amounts and dates; the alignment makes one adapter and one contract
  possible.
- **Shipping the PDF unconditionally.** Rejected: `expo-print` on web and with a
  large history is unproven; a spike decides.

## Consequences

- The export contract moves from a JSON schema to the XLSX layout, documented in
  `docs/project/development-notes/data-formats.md`; TICKET-013 no longer emits a
  snapshot and TICKET-054 no longer depends on it.
- Import loses a top-level version field: version handling moves into `Ajustes`,
  and a file without it is version 0 by definition.
- Backup is separated from export: two artifacts, two purposes, one restore path.
- Idempotency for external files is best-effort and documented, not guaranteed.
- The ticket scope grows in layout detail but not in product surface: still one
  action, one selector and one date range.
- The real files stay local under `docs/project/reference/my-finance/raw/` and are
  git-ignored; the committed `fixtures/` workbooks are synthetic and become the
  test baseline for both directions.

## Open questions

- Does `expo-print` produce an acceptable PDF on web and with a large history, or
  is the PDF deferred? **Resolved on 03/12/2026:** the spike passed. Android was
  tested with a large history and iOS Simulator/web with a regular history; the PDF
  ships and no limitation was deferred.
- Should a personal backup ever include social history (shared expenses and
  settlements)? Today it does not, so a restore leaves social ledgers empty.
- Which XLSX library is used for reading and writing (and whether it works on
  native without a Node polyfill)? **Resolved on 02/12/2026 for writing:** SheetJS
  `xlsx` 0.18.5 with the base64 writer; it bundles on web and Android without
  Node polyfills. **Resolved on 03/12/2026 for reading:** TICKET-053 evaluated the
  CDN release and adopted `xlsx@0.20.3` from
  `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`; the reader extracts cell
  values only and the web and Android bundles were rebuilt. See `data-formats.md`.

## Related

- `docs/project/tickets/[DONE] TICKET-013-FUTURE-DATA-EXPORT.md`
- `docs/project/tickets/[DONE] TICKET-053-FUTURE-DATA-IMPORT.md`
- `docs/project/tickets/TICKET-054-FUTURE-GOOGLE-DRIVE-BACKUP.md`
- `docs/project/development-notes/data-formats.md`
- `docs/project/development-notes/session-notes/2026-11-17-account-portability-and-notifications.md`
  (sections 5-7 superseded by this note)
