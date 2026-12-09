# Test Guide and Coverage

## 1. Coverage Goal
**Target: >= 90% global coverage for business logic.**

Reason: app with financial logic (balances, transfers, split expenses). Errors are costly. 90% forces critical logic coverage without chasing 100%.

Metrics: statements, branches, functions and lines >= 90%.

**Scope (enforced by `jest.config.js`):**
- `features/*/services/**/*.ts`
- `features/*/repositories/**/*.ts`
- `features/*/schemas/**/*.ts`
- `features/*/utils/**/*.ts`
- `shared/lib/**/*.ts`
- `shared/services/**/*.ts`
- `shared/utils/**/*.ts`

**Excluded on purpose:** screens, components, hooks, styles, routes (`app/`), providers, contexts, constants, types, tests and `*.d.ts`. UI and orchestration are still worth testing case by case, but they do not gate the business-logic threshold until a React renderer is added.

## 2. Testing Stack
- Jest (configured)
- ts-jest
- @types/jest
- (Future) @testing-library/react-native, react-test-renderer

## 3. What to Test
| Type | Priority | Notes |
|---|---|---|
| **Services** (business rules) | CRITICAL | Balances, transfers, expense splitting, validations |
| **Utils** (pure) | CRITICAL | Calculations, formatters, validators |
| **Repositories** | HIGH | Mock Firestore/Auth |
| **Hooks** | HIGH | Orchestration logic (not in the current coverage gate) |
| **UI Components** | MEDIUM | Key cases, don't over-test styles (not in the current coverage gate) |
| **Feature integration** | HIGH | MVP flows |

## 4. Test Structure
```text
features/xxx/
├── services/
│   ├── xxxService.ts
│   └── __tests__/xxxService.test.ts
shared/utils/
├── money.ts
└── __tests__/money.test.ts

lib/__tests__/  # existing
```

## 5. package.json Scripts
Available:
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --coverage --watchAll=false --runInBand",
    "test:rules": "bash scripts/test-rules.sh"
  }
}
```

## 6. Jest Config
`jest.config.js` collects coverage only from business logic and enforces the threshold:
```js
collectCoverageFrom: [
  "features/*/services/**/*.ts",
  "features/*/repositories/**/*.ts",
  "features/*/schemas/**/*.ts",
  "features/*/utils/**/*.ts",
  "shared/lib/**/*.ts",
  "shared/services/**/*.ts",
  "shared/utils/**/*.ts",
  "!**/__tests__/**",
  "!**/*.d.ts",
  "!**/*.types.ts",
],
coverageThreshold: {
  global: {
    statements: 90,
    branches: 90,
    functions: 90,
    lines: 90,
  },
},
```

## 7. Best Practices
- AAA: Arrange, Act, Assert
- Descriptive tests
- Isolated mocks
- Test behavior, not implementation
- One concept per test
- Reusable test data

## 8. Coverage Verification
Run `npm run test:coverage` (or `npm run test:ci` in CI). Jest fails when any global business-logic metric drops below 90%.

## 8.1 Copy Audit
Run `npm run check:copy` before finishing any UI change. The script parses TSX with the TypeScript compiler and fails on literal JSX text or copy-bearing literal props (`accessibilityLabel`, `accessibilityHint`, `placeholder`, `title`, `message`, `label`, `helperText`, `confirmLabel`, `cancelLabel`). User data and technical values are intentionally excluded.

Translation tests also enforce `es`/`en` key parity and the missing-key fallback; see `shared/i18n/__tests__/resources.test.ts`.

## 8.2 Firestore Rules Tests

`test/rules/**` runs against the Firestore emulator with `@firebase/rules-unit-testing`.
Run `npm run test:rules`; `scripts/test-rules.sh` prefers Homebrew JDK 21 when the active
Java is older (firebase-tools 15 requires 21+), starts the emulator, runs Jest with
`jest.rules.config.js` and shuts it down. The plain `npm test` ignores `test/rules`, so
unit tests never need an emulator.

Cover the new branches whenever a rule changes: allowed and denied writes, ownership and
membership, immutable fields and legacy documents. `firebase deploy --only
firestore:rules --dry-run` only compiles the file; it does not test access.

## 9. Checklist
- [ ] Critical logic covered
- [ ] Edge cases (0, negative, insufficient balance)
- [ ] Errors handled
- [ ] Isolated mocks
- [ ] Coverage >= 90%
- [ ] Rules changed: `npm run test:rules` and the dry-run pass
- [ ] Fast tests

## 10. Visual Checks
Use `docs/project/testing/dark-mode-visual-checks.md` for the light/dark
screenshots and computed-style results. Keep visual evidence in
`docs/project/testing/visual-checks/` when a ticket changes appearance.

## 11. Offline and Sync Manual Checklist

Run this on a device with `EXPO_PUBLIC_OFFLINE_FIRST=true` and the current
`firestore.rules` deployed (the `appliedMutations` contract and the
`transactions`/`transfers` `get`/`list` split). `npm run mobile:status` shows
the effective flag, `npm run mobile:refresh` restarts Metro with a clean cache
and `npm run mobile:android` rebuilds and installs the native app on a USB
device.

1. **Cache cold start**: open Wallets, Movements and Transfers online once, then
   enable airplane mode and open each list. They render the saved data and the
   header sync icon reports the offline state.
2. **Offline writes**: create an expense, an income and a transfer; edit one and
   delete another. The derived balance changes immediately and the header sync
   icon shows the pending badge.
3. **Restart**: kill the app, relaunch it offline, and confirm the same rows,
   pending count and balances.
4. **Exactly-once**: disable airplane mode; the queue drains (or press
   **Reintentar ahora**). In the Firebase console each document has the client
   id, `revision` is bumped once and there is exactly one
   `appliedMutations/{uid}__{mutationId}` per mutation. Pushing again does not
   duplicate money.
5. **Transient failure**: turn airplane mode on and off during a push; the queue
   pauses and resumes with backoff, and no row is lost.
6. **Permanent failure**: force a `permission-denied` (for example by testing a
   build against rules that deny the write); the row stays `failed` until
   **Reintentar ahora**, which requeues it.
7. **Two-device conflicts**: on device A, edit offline; on device B, edit or
   delete the same record; reconnect A. Open the conflict from `/sync`, check
   **Tu cambio** vs **Cambio de otro dispositivo** and resolve with each option
   in separate runs. Balances and history must match the decision.
8. **Wallet unavailable / insufficient funds**: remove or empty the wallet on
   another device while a movement/transfer is pending; the conflict explains
   the cause and only discards on an explicit choice.
9. **UI**: header sync icon in Inicio, Carteras, Movimientos and Social,
   Settings **Sincronización**, `/sync` and the conflict sheet in light and dark
   mode, Spanish and English, with the screen reader. The old bottom strip must
   not appear on any route.
10. **No regression online**: with the flag off, creating, editing and deleting
    movements and transfers behaves exactly as before.
11. **Logout purge**: with pending changes, signing out shows the warning and, on
    confirmation, that account disappears from the device (no rows for that
    `ownerId` remain); signing in again downloads the confirmed data.
12. **Local data purge**: the **Borrar datos locales** action in Settings asks for
    confirmation, removes the stored data and the pending changes of that
    account and leaves the other accounts untouched.
13. **Web**: with the web build open, the app runs online and the offline flag
    does not turn on even with `EXPO_PUBLIC_OFFLINE_FIRST=true` (V1 decision, see
    TICKET-076).

## 12. Dev log overlay and the custom entry

React Native's LogBox notification is white in this app's dark theme and, in
bridgeless development builds, it only shows **Open debugger to view warnings.**
with unreadable text. LogBox is not themeable through a public API, so the
project **replaces its notifications with a themed in-app overlay**:

- `lib/dev-logbox.ts` is imported from the root `index.js` (the `package.json`
  **main**, which then imports `expo-router/entry`). It calls
  `LogBox.ignoreAllLogs(true)` and wraps `console.warn`/`console.error` before
  the first render, so startup warnings are captured too.
- `lib/dev-log.store.ts` keeps at most three deduplicated entries, filters the
  known noise (Firestore offline messages and the React Native
  `SafeAreaView`/`ImageBackground` deprecations triggered by NativeWind),
  auto-dismisses after 8 seconds and exposes the store to React.
- `DevLogOverlay` (mounted in `app/_layout.tsx`, next to the navigator) renders
  each entry as a warning/error card using the app theme, with the message and a
  close action. The full message also stays in the Metro console.
- The trade-off is deliberate: the standard LogBox list and its white cards are
  hidden. Fatal errors still reach the console/Metro.
- To silence new known noise, add its substring to `IGNORED_PATTERNS`. Every
  other message is shown and readable; do not remove the custom entry.

## 13. Push notifications (TICKET-052)

This checklist runs on **physical iOS and Android devices** with a development
build; simulators and web intentionally report `unavailable`. Prerequisites:
Firebase on **Blaze**, `firestore.rules` and `functions/` deployed, a valid
`EXPO_PUBLIC_EAS_PROJECT_ID` in the client `.env`, APNs/FCM credentials in EAS
and a native rebuild with the `expo-notifications` plugin.

1. **App closed**: sign in with two accounts, close the receiver's app and
   create, edit and delete a settlement from the other account. Exactly one push
   arrives per event, with the amount and currency and no names or notes.
2. **Tap and back**: tapping the push opens the settlement detail and back lands
   on the friend detail, never on the inbox.
3. **Foreground**: with the receiver's app open, the in-app banner appears once
   and the system notification is not shown; navigating to `/notifications` and
   back does not duplicate it.
4. **Retry**: repeat the same write (or retry the `runTransaction`); no second
   push is sent for the same `dedupeKey`.
5. **Actor**: trigger an event the receiver caused; the receiving device gets no
   self-push.
6. **Logout**: sign out on the device and confirm no further pushes arrive; sign
   in again and confirm a new registration is active. Repeat the sign-out in
   airplane mode; the next online session of that account retries the revoke.
7. **Denied permission**: install fresh, deny the permission and confirm the
   in-app inbox still works and no error dialog appears. **Ajustes →
   Notificaciones** reports **Sin permiso**; on Android, while the OS still
   allows asking, pressing the row reopens the native modal; after a permanent
   denial (or on iOS) it opens the system settings. The one-time explained
   prompt must not reappear after the user interacts with the Settings row.
8. **Android channel**: the `default` channel uses maximum importance, sound and
   vibration. **iOS**: the permission asks for alert and sound (no badge) and the
   foreground presentation is silent.
9. **Account switch**: on a shared device, sign in with a second account and
   confirm a stale push of the first account is not deep-linked; it falls back
   to the current account's inbox.

Reference: `docs/project/development-notes/session-notes/2026-11-28-push-notifications.md`.

## 14. Account deletion and legal links (TICKET-081)

Run on a physical Android device with `firestore.rules` deployed and two accounts.
Use a settled pair, an unsettled pair and a group owned by the deleting account.

1. **Entry**: **Ajustes → Eliminar cuenta** opens `/account-deletion`; the screen
   explains that deletion is permanent and shows the settled-balance notice.
2. **Unsettled**: with an outstanding 1:1 or group balance, the success check is
   absent, the final button is disabled and the blocking debt is listed with its
   currency and a **Liquidar** action. A debt between other group members that does
   not involve the deleting user does **not** block the account; the screen stays
   settled for the user and allows the deletion.
3. **Owned group**: as the owner of a group with another member, the ownership blocker
   appears and **Transferir propiedad** opens the group; the final button stays
   disabled.
4. **Settled**: settle every balance, return to the screen and confirm the check, the
   enabled button and the password/Google reauthentication block.
5. **Offline and pending**: turn airplane mode on, or create a movement with pending
   uploads, and confirm the warning appears and deletion is blocked with a clear
   message.
6. **Reauthentication**: cancel the Google flow and confirm nothing is deleted; enter a
   wrong password and confirm the translated error and that the account survives.
7. **Delete**: reauthenticate and confirm; the success state appears and the app returns
   to `/login`. The account cannot sign in again, email search returns no result and the
   other account keeps the same balances, history and settlements.
8. **Shared data**: confirm the other member still sees the shared expense/settlement
   history, the deleted user appears as an anonymous member and group activity no longer
   shows their name snapshot.
9. **Legal links**: open **Privacidad y términos** from Settings and the privacy/terms
   links from login and verify-email; check both languages and the public URLs once
   published.
10. **Regression**: with the account still alive before step 7, create/edit/delete
    movements and transfers and confirm the hard-delete rules did not change the normal
    soft-delete behavior.

Reference: `docs/project/development-notes/session-notes/2026-12-01-legal-privacy-and-account-deletion-implementation.md`.

## 15. Data export (TICKET-013)

Run from **Ajustes → Exportar datos** on iOS (simulator or physical device) and
Android, on web (Chrome and Safari), and with a large history when available. The workbook contract is in
`docs/project/development-notes/data-formats.md`.

1. **XLSX native**: export all wallets, open the file in Excel/Numbers and confirm the
   sheets `Gastos`, `Ingresos`, `Transferencias`, `Carteras`, `Categorías` and `Ajustes`,
   the period title in row 1 and the contracted Spanish headers in row 2.
2. **Share sheet**: the native share sheet opens once with the file; cancelling it leaves
   the screen usable and no error dialog appears.
3. **PDF native**: print → share the PDF and confirm the page count, A4 landscape and the
   headers repeated on every page, with the same content as the workbook.
4. **Web**: Chrome and Safari download the `.xlsx`; the PDF opens the print window and the
   popup-blocked path shows its fallback message instead of failing silently.
5. **One wallet**: export a wallet that is the origin of one transfer and the destination
   of another; only its movements and the transfers touching it appear (in both
   directions, with both wallet names) and `Carteras` lists only that wallet.
6. **All wallets**: every active **and archived** wallet appears in `Carteras`, with all
   movements, transfers, categories and settings.
7. **Range**: a range that is not a calendar month exports exactly its rows; empty bounds
   export the full history; a range with no data shows the translated message and writes
   no file.
8. **Currency**: a movement in a currency other than the preferred one keeps the
   account-currency pair filled, leaves the default-currency pair empty and converts
   nothing.
9. **Escaping**: concepts and notes with quotes, line breaks and non-ASCII characters
   round-trip through both XLSX and PDF.
10. **Exclusions**: with a shared expense, settlement, group and friend present, none of
    that data appears in any sheet, for any scope.
11. **Language and theme**: `es` and `en`, light and dark, with the screen reader; the
    workbook headers stay Spanish in the English app.

**Result (03/12/2026):** passed. Android was exercised with a large history (PDF
generated, shared, opened, A4 landscape with repeated headers, six-sheet XLSX opened);
the iOS Simulator (iPhone 17, iOS 26.5) and web (Chrome and Safari) repeated the XLSX and
PDF checks with a regular history, including the web download, the print window and the
popup-blocked `PRINT_BLOCKED` path. iOS/web did not repeat the large-history run; the
large-history evidence comes from Android and the PDF pipeline is shared across
platforms. TICKET-013 closed on 03/12/2026.

Reference: `docs/project/development-notes/session-notes/2026-12-02-data-export-implementation.md`.

## 16. Data import (TICKET-053)

Run from **Ajustes → Importar datos** on a physical iOS and Android device, and on
web (Chrome and Safari). The workbook contract is in
`docs/project/development-notes/data-formats.md`. This checklist has **not** been
run yet.

1. **App export round-trip**: export a full account from TICKET-013, delete or
   change some records, import the workbook and confirm wallets, categories,
   movements, transfers and the applied settings, with totals matching the file.
2. **My Finance file**: import the owner's period export (Excel serial dates,
   `"<wallet> | <group>"` account values, no `Carteras`/`Categorías`/`Ajustes`) and
   confirm the wallets, categories, movements, transfers and totals; the wallets get
   the movement currency, the `other` type and no setting changes.
3. **Rejections**: remove a mandatory sheet, mutate a row-2 header, corrupt a money
   value and bump `formatVersion`; each case shows a translated error and **nothing
   is written**.
4. **Missing references**: import a movement that points at an unknown wallet and
   category, rename them in the preflight and confirm the records land on the new
   names; repeat skipping them and confirm they are removed from the counts.
5. **Collisions**: with an existing wallet/category name and an existing `Id`,
   resolve as `reuse`, `rename` and `skip` in separate runs and confirm no data loss.
6. **Idempotency**: import the same workbook twice and confirm the record count does
   not change; repeat without `Id` and confirm the fingerprint match and the
   documented duplicate caveat.
7. **Exclusions**: with shared expenses, settlements, groups and friends present,
   confirm none of that data appears after the import.
8. **Partial failure**: force a write failure mid-import and confirm the result card
   reports the affected counts and the already-written records stay consistent.
9. **Snapshot restore**: restore a TICKET-054 internal snapshot through the same
   pipeline; the version check, preflight, confirmation and writes behave as in the
   XLSX path, and no JSON import is offered anywhere in the UI.
10. **UI and accessibility**: `es` and `en`, light and dark, screen reader over the
    preflight, editable names, conflicts, warnings and result; the native picker and
    the web file input both open and the cancelled picker leaves no state behind.

Reference: `docs/project/development-notes/session-notes/2026-12-03-data-import-implementation.md`.
