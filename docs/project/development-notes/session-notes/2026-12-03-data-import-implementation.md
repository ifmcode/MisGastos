# Data import implementation (TICKET-053)

**Date:** 03/12/2026
**Scope:** TICKET-053 — XLSX import of the app export and the My Finance period export, the restore-only snapshot source for TICKET-054, the `/import` screen and the tests
**Status:** Implemented and verified; TICKET-053 closed on 03/12/2026
**Contract:** `docs/project/development-notes/data-formats.md`
**Decision record:** [`2026-12-02-xlsx-export-and-internal-backup.md`](2026-12-02-xlsx-export-and-internal-backup.md)

## Context

The 02/12/2026 decision record fixed one layout for portability: the XLSX period
export shared with My Finance, plus a separate internal snapshot owned by
TICKET-054. TICKET-013 delivered the export side. This session delivered the
reading side — one adapter for the app export and the owner's My Finance file —
and the validation, preflight and write pipeline that the Drive restore reuses.

The import is additive and explicit: nothing is written before the file is
validated and the user confirms a preflight summary. There is no replace-account
action and no JSON import in the UI.

## Decisions

### 1. One XLSX adapter reads both files

The My Finance period export and the TICKET-013 export share sheet names, headers
and value shapes, so a single reader serves both. The three mandatory sheets
(`Gastos`, `Ingresos`, `Transferencias`) carry the period title in row 1, the
fixed Spanish headers in row 2 and data from row 3; `Carteras`, `Categorías` and
`Ajustes` are optional. A missing sheet, a mutated header, malformed money, an
invalid date, an unsupported `formatVersion` and an empty workbook are rejected
with a stable code from `features/import/utils/import.errors.ts` and nothing is
written.

### 2. Tolerant reading, strict writing

Dates accept ISO (`YYYY-MM-DD` or ISO datetime) and Excel serial numbers. A
`Cuenta`/`Saliente`/`Entrante` value of the form `"<name> | <group>"` resolves to
the wallet name on the left of the pipe. Amounts prefer the account-currency pair
and fall back to the default-currency pair only when the account pair is empty;
the import never converts. `Comentario` becomes `concept`, `Notas` becomes
`notes` and `Etiquetas` is ignored because MisGastos has no tags. For a transfer
only the outgoing pair is read, and an incoming amount that differs from the
outgoing one raises a warning instead of a failure.

### 3. A workbook without `Ajustes` is the external source

XLSX has no top-level version, so `formatVersion`, `exportedAt` and `appVersion`
live in the optional `Ajustes` sheet. Without it the model is the external My
Finance source with implicit `formatVersion` 0, each wallet takes the currency of
its movements (falling back to the default pair) and the `other` type, and the
profile is left untouched.

### 4. The snapshot is a second source, restore-only

`features/import/utils/snapshot-import.*` parses the TICKET-054 internal snapshot
(JSON, integer cents, top-level `formatVersion`/`exportedAt`/`appVersion`) into
the same `ImportModel`, so validation, preflight, confirmation and writing are
the same code path. The snapshot is never an export and has no UI entry.

### 5. Preflight and plan are pure and separate from writing

`buildImportPreflight` produces the counts, the settings preview, the editable
new wallet/category names and the per-item conflicts; `buildImportPlan` turns the
user's explicit `reuse`/`rename`/`skip` choices into decisions. Both are pure
modules with colocated tests. `ImportService` only wires them to the injected
repositories, and `writeImportPlan` writes wallets and categories first, then the
records in chronological order, then the settings when the user confirmed them.

### 6. Balances are derived, but an opening is not invented

A new wallet takes its opening from `Carteras.currentBalance`
(`opening = balance − net`) when that sheet exists. Otherwise only chronological
outgoing transfers can force an opening; a negative derived opening falls back
and warns, and expenses alone never invent funds. A reused wallet is never
re-based, but it warns with the stored balance and the imported net so the
mismatch stays visible.

### 7. Currency inconsistencies block instead of converting

A movement or transfer whose currency does not match its wallet is marked
`blocked` in the preflight and skipped. The snapshot path stays strict and
rejects the same inconsistency, because a restored snapshot is expected to be
internally consistent.

### 8. The import writes online through the existing repositories

This is a deliberate deviation from offline-first. The outbox validates against
the local wallet and category rows, and a bulk file whose wallets and categories
are created by the same import would half-apply. The import therefore writes
directly through the existing Firestore repositories, and the next sync pull
fills the read cache. The ticket documents the deviation rather than adding a
second write path to the outbox.

### 9. Settings are opt-in

Preferred currency, language and theme from `Ajustes` apply only after the
explicit confirmation and can be skipped without touching the profile.
`includeInTotalDefault` is informational, as documented in `data-formats.md`.

### 10. Idempotency uses `Id` first, fingerprint second

Rows with an `Id` are matched on it; external My Finance rows have no id and fall
back to a deterministic `(date, type, amount, currency, wallet name, category
name, concept)` fingerprint plus an import id. Rows that are identical in all
those fields are indistinguishable and can collapse — the documented caveat.

### 11. SheetJS build evaluated and pinned

The public npm registry stops at `xlsx@0.18.5`; the maintained fixes live only in
the SheetJS CDN builds. Because this ticket parses external workbooks, the
dependency moved to **`xlsx@0.20.3`** from
`https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` in `package.json` and
`package-lock.json`. The reader extracts cell values only and never evaluates
formulas or macros, and both the web and Android bundles were rebuilt with the
new build before closing.

### 12. Soft-deleted rows are restored by their `Id`

The app deletes movements and transfers logically (`deletedAt`), so an export
taken before a delete still carries ids that now exist as soft-deleted documents.
A normal create with that id would fail the Firestore revision rules, so
`CreateTransactionDto`/`CreateTransferDto` gained an import-only
`restoreDeleted` flag: the create operation reads the document, verifies the
owner and the soft-delete stamp, writes `deletedAt: null` with `revision + 1`,
preserves `createdAt` and reapplies the wallet effect. The normal app create path
never sets the flag. Covered by operation tests for both movements and transfers.

## Implementation

- `features/import/constants/import-layout.ts`: sheet names, headers and keys.
- `features/import/types/`: the import model, plan and write types.
- `features/import/utils/xlsx-import.*`: workbook validation, headers, rows,
  amount pairs, dates, optional sheets, wallet and category resolution and
  settings — one responsibility per module, colocated tests.
- `features/import/utils/snapshot-import.*`: the restore-only snapshot reader.
- `features/import/utils/import-validation.*`, `import-preflight.*`,
  `import-fingerprint.ts`, `import-money.ts`, `import-dates.ts` and
  `import.errors.ts`: the pure validator, preflight, plan and stable codes.
- `features/import/services/`: `import.service.ts` (parse, load, preflight,
  plan, write), `import-write.*` (wallets, categories, records, settings and the
  partial-failure state) and `import.factory.ts`.
- `features/import/lib/`: the native file picker and the web input fallback.
- `features/import/hooks/` and `features/import/components/` with
  `features/import/styles/import.styles.ts`: screen, preflight summary, settings
  section, entity sections, conflict choices, warnings and the result card.
- `features/import/locales/{es,en}.json`: the `import` namespace; no literal copy.
- `app/import.tsx`, plus the entry point
  `features/settings/components/settings-import-link.tsx` (**Ajustes → Importar
  datos**).

## Verification

- `npx tsc --noEmit` and `npx expo lint`: clean.
- `npx jest --coverage`: **547 suites / 3778 tests** pass, with global coverage
  **96.77 % statements, 90.66 % branches, 97.75 % functions and 97.75 % lines**.
- `npm run check:copy`: **417 TSX** files audited.
- `npx expo export` succeeds on web and on Android, so the `xlsx` reading path
  resolves on both platforms.
- Import scope: 20 suites / 151 tests, including the fixture pipeline over
  `docs/project/reference/my-finance/fixtures/` and the double-import
  idempotency case.

## Review follow-up

A read-only review found one blocker and three majors, all fixed before closing:
an invented opening could create funds; an expense-only file could derive an
opening; a reused wallet could be re-based; and cross-currency rows produced
guaranteed write failures. The fixes are the balance policy and the `blocked`
preflight state described above.

## Known limits

- The manual physical-device checklist (picker, preflight, write and partial
  failure on a real device, es/en and light/dark) is an owner follow-up. It is
  not an open code requirement.
- Shared, group, friend and other users' data is never imported, and the import
  never merges records silently.
- Rows identical in every fingerprint field can collapse; the caveat is expected
  for external files without an `Id`.

## Related

- [`[DONE] TICKET-053-FUTURE-DATA-IMPORT.md`](../../tickets/%5BDONE%5D%20TICKET-053-FUTURE-DATA-IMPORT.md)
- [`data-formats.md`](../data-formats.md) — sheet, column and value contract
- [`2026-12-02-xlsx-export-and-internal-backup.md`](2026-12-02-xlsx-export-and-internal-backup.md)
  — decision record
- [`2026-12-02-data-export-implementation.md`](2026-12-02-data-export-implementation.md)
  — the export side of the same layout
