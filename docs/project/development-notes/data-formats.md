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
- Header text and column order are a **fixed Spanish contract**, independent of the
  app language and outside the translation namespaces (they are not UI copy).
- MisGastos appends `Notas` and `Id` after the My Finance columns on all three
  data sheets. `Id` is the Firestore document id; it is what makes an import
  idempotent.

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
| 8 | `Comentario` | Transfer concept |
| 9 | `Notas` | Optional notes (MisGastos-only) |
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
| `formatVersion` | Contract version of the workbook |
| `exportedAt` | Export timestamp |
| `appVersion` | App version that wrote the file |
| `preferredCurrency` | Preferred currency code of the account |
| `language` | App language |
| `theme` | Theme preference |
| `includeInTotalDefault` | Include-in-total default |

Unknown keys are ignored on read. XLSX has no top-level version field, so a
workbook without `Ajustes` is the **external My Finance source** with implicit
`formatVersion` 0.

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
