# Deleted-account display name: legal review and publication (TICKET-092)

**Date:** 10/12/2026
**Ticket:** TICKET-092 - Deleted accounts: preserve the last known display name in shared history
**Status:** review accepted; version 1.1 published; TICKET-092 closed
**Related:** `2026-12-09-deleted-account-name-retention.md` (design),
`2026-12-09-deleted-account-name-implementation.md` (implementation), TICKET-090

## 1. Review

Qualified counsel reviewed and accepted the version 1.1 texts on 10/12/2026 with no
further changes:

- privacy policy (ES/EN): the email, the public profile and the discoverable identity are
  deleted; only the last display name is retained for the people who already saw it
  (friends and group members), under the «Cuenta eliminada» tag, and it is not used for
  searches or new interactions;
- account-deletion page (ES/EN): the same retention, the shared-ledger amounts and dates,
  the orphan balance and the write-off;
- terms (ES/EN): the shared data is retained with the last display name and without the
  email or the public profile;
- `data-safety.md`: the name and shared-ledger answers now describe the retention;
- in-app snapshot regenerated from the published HTML (version 1.1, 10/12/2026).

## 2. Publication

The pages were published on 10/12/2026 as version 1.1. Version 1.0 remains the previous
published version. The app snapshot and the legal index (`docs/legal/README.md`) were
updated to match.

## 3. Verification

- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (552 suites / 3889 tests),
  `npm run check:copy` (423 TSX), `npm run test:rules` (56/56) and the compiled rules
  dry-run.
- Reviewer: `approve with nits`; the forged-name major and the data/UI minors were fixed.

## 4. Pending

- Deploy the rules with `npm run firebase-deploy:rules`.
- Validate the two-account flow (search, blocked new records, payments and the preserved
  name) in TICKET-090.
- Declare the retention in Play Console (TICKET-090).
- Presentation follow-ups: red pill in timeline/activity rows and the preserved name in the
  moderation/write-off dialogs.
