# Data formats - XLSX export/import and internal backup

**Scope:** reference contract for TICKET-013 (export), TICKET-053 (import) and
TICKET-054 (Drive backup). Non-dated reference document, kept in
`docs/project/development-notes/` on purpose.
**Decision record:** `session-notes/2026-12-02-xlsx-export-and-internal-backup.md`

## The rule

One import adapter reads both XLSX sources: the workbook written by TICKET-013 and
the My Finance period export (`ru.innim.my_finance`). The internal backup snapshot
of TICKET-054 is a different artifact and is **restore-only**: it is never written
as an XLSX, never offered as a user export and never importable outside the Drive
restore path.

## Reference files

- **Real inputs, local only:** `../reference/my-finance/raw/` holds the owner's
  actual `.xlsx` and `.mmbackup`. The folder is git-ignored (the files carry
  personal financial data) and is the reference for the layout, never a test input.
- **Committed fixtures:** `../reference/my-finance/fixtures/` holds two synthetic
  workbooks that follow this contract — `my-finance-period-sample.xlsx` (external
  source, no `Ajustes`, serial dates) and `misgastos-export-sample.xlsx` (app
  export with `Carteras`/`Categorías`/`Ajustes` and ISO dates). See the folder
  README for the covered cases.

## XLSX workbook

- Three mandatory sheets, in this order: `Gastos`, `Ingresos`, `Transferencias`.
- Three optional MisGastos sheets after them: `Carteras`, `Categorías`, `Ajustes`.
- Row 1 is a title, row 2 holds the headers, data starts in row 3.
- The title follows the My Finance shape: `Lista de gastos/ingresos/transferencias
  para el período entre <desde> y <hasta>`.
- **Open bounds in the title:** the requested bounds always win; an empty bound
  falls back to the earliest/latest exported record date, so the title always
  keeps the My Finance `entre <desde> y <hasta>` shape. Dates render with fixed
  Spanish month names (`1 de noviembre de 2026`), never with `Intl` or the device
  locale.
- Header text and column order are a **fixed Spanish contract**, independent of the
  app language and outside the translation namespaces (they are not UI copy).
- MisGastos appends `Notas` and `Id` after the My Finance columns on all three
  data sheets. `Id` is the Firestore document id; it is what makes an import
  idempotent.
- **Soft-deleted records are excluded** from every sheet.

### Scope contents

- **All wallets** (default): every active and archived wallet with its metadata,
  all movements, all transfers, all owner categories and the account settings.
- **One wallet:** `Carteras` lists only that wallet and the data sheets carry only
  its movements; a transfer is included when either side is that wallet, and both
  wallet names are still written so the movement stays readable.
- `Categorías` lists every owner category in both scopes (it is a lookup sheet,
  not a wallet-scoped one), and `Ajustes` is always present.
- Shared expenses, settlements, groups, friends and other users' data are never
  part of the snapshot the exporter reads, so no scope can include them.

### Writer and platform delivery

- The workbook is written locally with **SheetJS `xlsx` 0.20.3** (CDN build):
  `XLSX.write(workbook, { type: "base64", bookType: "xlsx" })`. No backend and no
  conversion service are involved.
- On native, the base64 payload is written to the app cache with
  `expo-file-system` and handed to the platform share sheet with `expo-sharing`.
  On web the same bytes are downloaded as a `Blob`; there is no share sheet.
- The PDF (shipped after the 03/12/2026 spike) renders the **same workbook model** to HTML
  (A4 landscape, one section per sheet, a repeating `<thead>`, escaped cells and
  translated `Sí`/`No` for booleans) and goes through `expo-print` on native
  (then the share sheet) or the browser print window on web. It is a read-only
  rendering and is **never** an import source.
- **Version decision:** the public npm registry stops at `xlsx@0.18.5`; the
  maintained fixes live in the SheetJS CDN builds. TICKET-053 evaluated the CDN
  release and pinned **`0.20.3`** from
  `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`, so the exporter and the
  external-workbook reader share the patched build. The reader extracts cell
  values only and never evaluates formulas or macros. Re-evaluate the build when
  SheetJS publishes a newer release or returns to the npm registry.
- Empty exports are refused: when the three data sheets would all be empty the
  service returns the `NO_DATA` code and the UI shows a translated message
  instead of writing an empty file. An invalid range and a missing wallet have
  their own codes.
- Implementation map and the pending manual spike: `session-notes/2026-12-02-data-export-implementation.md`.

### `Gastos` and `Ingresos`

| # | Header | Content |
|---|---|---|
| 1 | `Fecha y hora` | ISO `YYYY-MM-DD` or ISO datetime |
| 2 | `Categoría` | Category name |
| 3 | `Cuenta` | Wallet name |
| 4 | `Cantidad en la divisa predeterminada` | Real amount, only when the movement currency equals the preferred currency |
| 5 | `Divisa predeterminada` | Preferred currency code, only with column 4 |
| 6 | `Cantidad en la divisa de la cuenta` | Real amount in the wallet currency |
| 7 | `Divisa de la cuenta` | Wallet currency code |
| 8 | `Cantidad de la transacción en la divisa de la transacción` | Always empty in our export |
| 9 | `Divisa de la transacción` | Always empty in our export |
| 10 | `Etiquetas` | Always empty: MisGastos has no tags |
| 11 | `Comentario` | Movement concept |
| 12 | `Notas` | Optional notes (MisGastos-only) |
| 13 | `Id` | Document id (MisGastos-only) |

### `Transferencias`

| # | Header | Content |
|---|---|---|
| 1 | `Fecha y hora` | ISO `YYYY-MM-DD` or ISO datetime |
| 2 | `Saliente` | Origin wallet name |
| 3 | `Entrante` | Destination wallet name |
| 4 | `Cantidad en divisa saliente` | Real amount |
| 5 | `Divisa saliente` | Currency code |
| 6 | `Cantidad en divisa entrante` | Always empty in our export |
| 7 | `Divisa entrante` | Always empty in our export |
| 8 | `Comentario` | Always empty: a `Transfer` has no concept field |
| 9 | `Notas` | Optional transfer notes (MisGastos-only) |
| 10 | `Id` | Document id (MisGastos-only) |

### `Carteras` (optional)

| Header | Content |
|---|---|
| `name` | Wallet name |
| `type` | Wallet type: `cash`, `bank` or `other` |
| `currency` | Currency code |
| `includeInTotal` | Whether the wallet counts in the global total |
| `currentBalance` | Derived balance, informational |
| `archivedAt` | Archive date, empty when active |
| `id` | Document id |

### `Categorías` (optional)

| Header | Content |
|---|---|
| `name` | Category name |
| `type` | `expense` or `income` |
| `id` | Document id |

When `Carteras` is absent (the My Finance file), the import creates each wallet
from its movements with the currency of `Divisa de la cuenta` and the default
`other` type, and treats every wallet as active. When `Ajustes` is absent, the
profile is left untouched.

### `Ajustes` (optional, key/value)

| Key | Content |
|---|---|
| `formatVersion` | Contract version of the workbook; our writer emits `"1"` |
| `exportedAt` | Export timestamp |
| `appVersion` | App version that wrote the file |
| `preferredCurrency` | Preferred currency code of the account |
| `language` | App language |
| `theme` | Theme preference |
| `includeInTotalDefault` | Default for new wallets (no stored account preference exists), written as the string `"true"`/`"false"` |

Version values are strings: `formatVersion` is `"1"` and `includeInTotalDefault` is
`"true"`/`"false"` (never a boolean cell), so the key/value sheet stays uniform and
an importer reads it with one coercion rule. `includeInTotalDefault` is the app's
new-wallet default, not a stored account preference: it is informational and must
not overwrite a profile value on import. Unknown keys are ignored on read.
XLSX has no top-level version field, so a workbook without `Ajustes` is the
**external My Finance source** with implicit `formatVersion` 0.

## File name

`misgastos-<account>-<scope>-<range>.xlsx`, lowercased, diacritic-free and
dash-separated, with each segment capped at 40 characters:

- `<account>`: the account display name (fallback `cuenta`).
- `<scope>`: `todas` for all wallets, or the selected wallet name (fallback
  `cuenta`).
- `<range>`: `from_to`, `desde-<from>`, `hasta-<to>` or `completo` when both bounds
  are empty.

Example: `misgastos-ana-garcia-todas-2026-11-01_2026-11-30.xlsx`. The PDF reuses
the same name with a `.pdf` extension.

## Value rules

- **Dates:** the export writes readable ISO. The import accepts ISO and Excel
  serial numbers, so the My Finance file (serial, e.g. `46356`) reads unchanged.
- **Money:** the workbook stores decimal amounts with their currency; the app
  works in integer cents and converts only at the boundary. There is **no currency
  conversion, ever**, and mixed currencies stay per record.
- **Currency pairs:** the import prefers the account-currency pair
  (`Cantidad en la divisa de la cuenta` + `Divisa de la cuenta`) and falls back to
  the default-currency pair when the account pair is empty. The export fills the
  default pair only when the movement currency equals the preferred currency.
- **Third-currency pair:** always empty in our export; tolerated but not used on
  import.
- **Transfers are single-currency:** the outgoing pair carries the amount and the
  incoming pair stays empty. The import warns when an incoming amount is present
  and differs from the outgoing one.
- **`Cuenta` / `Saliente` / `Entrante`:** our export writes the wallet name only.
  The import also accepts My Finance's `"<name> | <group>"` form and uses the left
  side of the pipe, so `"BBVA | Diario"` resolves to the wallet `BBVA`.
- **`Comentario` → `concept`, `Notas` → `notes`, `Etiquetas` ignored.** MisGastos
  has no tags.
- **Transfers keep their notes in `Notas`.** `Transfer` has no concept, so the
  export leaves `Comentario` empty and writes `Transfer.notes` into `Notas`; the
  importer maps `Notas` back to `notes`. Movement concepts keep `Comentario` and
  movement notes keep `Notas`, so both round-trip without changing column.
- **Excluded by design:** shared expenses, settlements, groups, friends and any
  other user's data never appear in the workbook.

## Import identity and idempotency

- Use the `Id` column when present: importing the same workbook twice updates
  instead of duplicating.
- External My Finance rows have no `Id`, so the fallback is a deterministic
  fingerprint `(date, type, amount, currency, wallet name, category name,
  concept)` combined with an import id.
- **Caveat:** two genuinely identical rows (same date, type, amount, currency,
  wallet, category and concept) collapse into one. This is documented rather than
  solved, because the external file carries no identifier.

## Import balance policy

- **New wallets derive their opening balance** as
  `Carteras.currentBalance − net` when the sheet carries a balance, so the final
  balance reproduces the file instead of trusting a stored number.
- **Otherwise only outgoing transfers force an opening.** A chronological outgoing
  transfer cannot overdraw its wallet, so the minimum opening that lets every
  transfer pass is used. Expenses alone may drive a wallet negative: they never
  invent an opening balance.
- **A negative derived opening falls back to the transfer minimum** and raises a
  balance warning that explains the difference.
- **Reused wallets keep their stored balance.** The import warns with the stored
  balance plus the imported net; it never rewrites the existing value.
- **Mixed currencies are blocked, not converted.** A movement whose currency does
  not match its wallet, or a transfer whose two sides disagree, is `blocked` in the
  preflight and skipped. The internal snapshot is held to the same strict rule.
- **Soft-deleted rows with the same `Id` are restored.** A movement or transfer
  exported before a logical delete still exists with `deletedAt`; the import
  restores that document (`deletedAt: null`, `revision + 1`, `createdAt` kept) and
  reapplies its wallet effect instead of failing the revision rules.
- **Import writes online through the existing Firestore repositories**, even with
  offline-first enabled. The outbox validates each movement against local wallet and
  category rows and a bulk file creates both in the same run, so queueing it would
  half-apply the file; the next sync pull fills the cache.

Implementation detail: `session-notes/2026-12-03-data-import-implementation.md`.

## Internal backup snapshot (TICKET-054, restore-only)

JSON, written and read only by the Drive backup and its restore through the
TICKET-053 pipeline. Not an export format and not offered to the user.

```json
{
  "formatVersion": 1,
  "exportedAt": "2026-12-02T13:55:20Z",
  "appVersion": "<app version>",
  "wallets": [],
  "movements": [],
  "transfers": [],
  "categories": [],
  "settings": {}
}
```

- Top-level `formatVersion`, `exportedAt` and `appVersion` (unlike the XLSX, where
  they live in `Ajustes`).
- Collections: `wallets`, `movements`, `transfers`, `categories`, `settings`.
- Money is stored in **integer cents** with its currency; no conversion.
- One self-contained file that restores the whole personal account, like the
  `.mmbackup` reference (a ZIP wrapping a full SQLite database) but in JSON.
- No shared expenses, settlements, groups, friends or other users' data.
- Balances are informational; the restore recomputes them.
