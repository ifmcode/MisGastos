# My Finance reference files

Inputs for the export/import contract (TICKET-013 and TICKET-053). The contract
itself lives in [`data-formats.md`](../../development-notes/data-formats.md).

## Layout

```text
docs/project/reference/my-finance/
├── README.md          (this file, committed)
├── raw/               (git-ignored: the owner's real files)
└── fixtures/          (committed: synthetic workbooks for tests)
```

## `raw/` — real files, never committed

The owner supplied two real My Finance files on 02/12/2026. They contain personal
financial data, so `raw/` is ignored by `.gitignore` (and `*.mmbackup` globally).
They stay on the owner's machine and are the reference for the layout, not a test
input.

| File | What it is |
|---|---|
| `2026_12_02_13_51_54_195643.xlsx` | Period export with `Gastos`, `Ingresos` and `Transferencias`; title in row 1, headers in row 2, data from row 3; Excel serial dates, decimal amounts and `"<wallet> \| <group>"` account values. It forces one calendar month. |
| `2026_12_02_13_55_20_694072.mmbackup` | ZIP with an 8-byte prefix wrapping `MyFinance.db` (SQLite: `account`, `account_balance`, `category`, `transaction`, `transfer`, `tag`, `rates`, `user_profile`, `sync_*`). A full restorable backup, not a readable export. Conceptual reference for TICKET-054 only. |

Do not copy these files into a commit, an issue, a PR or a ticket. If a new real
file is needed, drop it in `raw/` and describe it here.

## `fixtures/` — synthetic workbooks, committed

Generated with fictitious data; they follow the documented layout and cover the
import edge cases. Tests can read them directly.

| File | Covers |
|---|---|
| `my-finance-period-sample.xlsx` | External source: exactly three sheets, no `Ajustes`, so it is version 0. Excel serial dates (including a fractional datetime), `"<wallet> \| <group>"` values, a default-currency pair left empty, a third-currency pair filled, an expense with a quoted note, a note with a newline and non-ASCII characters, rows with and without `Id`. |
| `misgastos-export-sample.xlsx` | App export: same data but in the rules the serializer must produce — ISO dates, wallet name only (no `" | <group>"`), always-empty third-currency pair, single-currency transfers and an `Id` on every row — plus `Carteras` (active and archived wallet, boolean `includeInTotal`), `Categorías` and `Ajustes` (`formatVersion` 1, `exportedAt`, `appVersion`, preferred currency, language, theme and include-in-total default). |

Expected data rows: `Gastos` 4, `Ingresos` 2, `Transferencias` 3. The external file
has 3 sheets and the app export 6.

## Rules

- `raw/` is local-only; `fixtures/` is synthetic and safe to commit.
- A fixture change must keep the header contract in `data-formats.md` intact.
- When the import/export modules exist, copy or reference these fixtures from their
  colocated `__tests__` instead of duplicating new ones.
