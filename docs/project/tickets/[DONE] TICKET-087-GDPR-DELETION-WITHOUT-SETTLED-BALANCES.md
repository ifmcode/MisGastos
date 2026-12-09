# [DONE] TICKET-087 - Account Deletion Without Settled Balances

**Type:** Compliance / Data / UX
**Priority:** Critical
**Status:** ✅ Done (09/12/2026)
**Related:** TICKET-081, TICKET-083, TICKET-068, TICKET-046, TICKET-010
**Sprint:** V1 / Phase 8 (before TICKET-083 closes and before TICKET-074)

## Description

The current deletion flow makes the right to erasure depend on paying debts: every 1:1
balance and the user's net in every group must be zero, and an owner must transfer every
group first. The RGPD does not allow that general condition, and Google Play requires
deletion to be available from inside and outside the app with only the retention that is
legitimately justified.

This ticket removes the settled-balance and owned-group blockers, lets the user choose a
successor for each owned group, keeps the shared ledger with a neutral identity, and gives
the remaining participants a way to close an orphan debt. The free-text fields are retained
and disclosed as personal data, not presented as anonymous.

The texts, the Play Data safety answers and the in-app snapshot must change in the same
ticket so the published documents match the real behaviour.

## Requirements

### Deletion preconditions

- [x] Delete the `BALANCE_NOT_SETTLED` and `OWNED_GROUP` blockers from the status engine,
      the service guard and the purge re-check; a settled ledger is no longer a
      precondition
- [x] Keep only technical preconditions: signed-in user, online, no pending local changes
      and a recent reauthentication
- [x] Remove the blocker list, the settle links and the "settled" ready gate from
      `features/account-deletion`; replace them with a short explanation of what is
      deleted and what is retained

### Owned groups

- [x] When the user owns a group with more members, show a required successor step before
      deleting: one active member per owned group, chosen by the user
- [x] Validate every selection against the live group and refuse to continue while an
      owned group has no chosen successor
- [x] Transfer ownership to the chosen member and then leave the group in the purge; the
      existing transfer operation and rules stay the source of truth
- [x] A group where the user is the only member is still deleted
- [x] Never leave a group without an owner and never block the deletion because of the
      group

### Shared ledger and orphan debts

- [x] Keep the shared expenses, group expenses, settlements and group ledger rows that
      other participants need; do not delete their history
- [x] Delete the account, the profile, the public profile, personal wallets, movements,
      transfers, categories, notifications and tokens as today
- [x] Keep the deleted uid only as the pseudonymous key needed to preserve the ledger and
      never resolve it to a profile
- [x] Offer the remaining participant a way to close a balance whose counterparty was
      deleted: a settlement or write-off recorded against the neutral identity, so the
      active balance reaches zero
- [x] Define and test the 1:1 and group cases: the deleted user owed money, the deleted
      user was owed money, and a group balance affected by the deleted user
- [x] Do not invent or redistribute amounts between the remaining participants; closing
      the orphan balance must be an explicit action by an affected participant
- [x] Keep the orphan balance visible as “Usuario eliminado” until it is closed

### Identity and free text

- [x] Null the `targetName` snapshots and review any other stored display name; the
      deleted uid remains only as a ledger key
- [x] Do not claim that free-text descriptions and notes are anonymised: they may still
      identify the user and are retained as personal data under the RGPD
- [x] Do not automatically rewrite free-text fields; the economic record must stay intact
- [x] Document the retention purpose, the access limitation and the review of necessity

### Rules, data and tests

- [x] Update `firestore.rules` so the owner can transfer ownership and leave during the
      purge, and so closing an orphan balance is allowed for an affected participant
      without reopening any deleted profile
- [x] Add or update rules tests for the owner transfer, the leave with a non-zero balance,
      the orphan settlement and the deleted profile
- [x] Update the unit tests for the blocker engine, the status loader, the service
      preconditions, the purge and the group leave/transfer
- [x] Keep money invariants: integer cents, no re-rounding, no redistribution, a settlement
      never exceeds the outstanding balance

### Legal texts and store

- [x] Rewrite the account-deletion page, the privacy retention section and the terms so
      deletion is not conditioned on settling debts and the retention is described as
      pseudonymised personal data
- [x] Update `docs/legal/data-safety.md` and the Play Data deletion answers
- [x] Regenerate `features/legal/content/*.json` and verify the app renders the same text
- [x] Keep TICKET-083 open for counsel review and the Play submission

## Acceptance Criteria

- [x] A user with pending 1:1 or group balances can delete the account
- [x] A group owner chooses a successor, the ownership transfer succeeds and the user
      leaves; no group is left without an owner
- [x] A sole-member group is deleted with the account
- [x] The deleted account cannot sign in, has no public profile and cannot be found
- [x] Shared history and balances remain for the other participants, with the deleted user
      shown as “Usuario eliminado”
- [x] An affected participant can close an orphan balance and the active balance reaches
      zero without changing unrelated balances
- [x] No free-text field is presented as anonymous; the retention is documented
- [x] The published legal pages, the in-app snapshot and the Play answers match the new
      behaviour (the Play Console submission itself stays in TICKET-083)
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass

## Implemented (08/12/2026)

### Deletion and successor
- Removed the settled-balance and owned-group blockers from the status engine, the service
  guard and the purge re-check. `loadStatus` is always ready; only online, pending changes
  and reauthentication remain.
- `deleteAccount(credentials, { successors })` re-reads the groups, validates one chosen
  successor per owned shared group and passes the map to the purge. The purge transfers
  ownership, then leaves with `targetName: null` and `skipBalanceGuard`; a sole-member
  group is deleted; a retry after the transfer skips it. New codes: `SUCCESSOR_REQUIRED`,
  `INVALID_SUCCESSOR`.
- The deletion screen removes the blocker list and adds a required successor section with
  a modal picker, accessible rows and the new copy. `canDelete` waits for the groups and
  every successor.

### Orphan debt and write-off
- `Settlement` and `GroupSettlement` gain `writeOff: boolean` (legacy false); the mapper,
  SQLite migration 005, offline snapshots and sync honor it.
- `writeOffSettlement` and `writeOffGroupSettlement` close the full outstanding balance of
  one currency from the retained ledger, without wallet or notification, and reject a live
  counterparty with `WRITE_OFF_NOT_ALLOWED`.
- `GroupBalances` exposes `directDebts` (always the stored pair view). The group debt step
  lists orphan pairs from `directDebts` in a separate section, so a simplified view can no
  longer hide or misroute the write-off.
- The friend detail and the group debt step offer **Cerrar saldo** per orphan currency;
  write-off rows are read-only in the detail (no edit, no wallet link).

### Rules and tests
- `firestore.rules`: `writeOff` allowed and immutable, 1:1 and group write-off branches,
  counterparty without `publicProfiles`, group counterparty outside `memberIds`.
- New `@firebase/rules-unit-testing` harness (`test/rules`, `jest.rules.config.js`,
  `scripts/test-rules.sh`, `npm run test:rules`) with 15 cases covering both write-offs,
  live accounts, immutability, legacy documents, ownership transfer and leave with debt.
- Verification: tsc, lint, **551 suites / 3825 tests**, `check:copy` (421 TSX), rules
  **15/15** and rules dry-run. Reviewer findings B1 (simplified group debt) and M1 (live
  former member) fixed; m1 dead copy removed.

### Open
- Legal texts, Data safety and snapshot updated and published on 09/12/2026
  (`https://ifmcode.github.io/MisGastos/legal/`).
- Release follow-up tracked in TICKET-083: deploy the updated `firestore.rules`, validate
  deletion/successor/write-off on a device, and enter the Play Data deletion answers.
  The app must not be submitted before those steps.

## Technical Notes

- Deletion code: `services/account-deletion.service.ts`, `account-deletion.purge.ts`,
  `account-deletion.purge-groups.ts`, `account-deletion.successors.ts`;
  `groups/services/groups-deletion.usecases.ts` exposes the purge leave and transfer.
- `leaveGroupRecord` keeps its normal balance guard; `leaveGroupForDeletion` passes
  `skipBalanceGuard` and is only reachable from the purge.
- Shared expenses store only `userId`, cents and dates; no name/email copies.
  `groupActivity.targetName` is nulled; the uid remains a pseudonymous ledger key.
- `getGroupMemberName` falls back to a translated label when the uid no longer resolves.
- Write-off code: `settlements/services/settlement-write-off.ts`,
  `group-expenses/services/group-settlement-write-off.ts`, `writeOff` in both types and
  repositories, migration 005.
- `GroupBalances.directDebts` is the stored pair view; the UI uses it for orphan rows.
- Rules: `isSettlementWriteOffTarget` and `isGroupSettlementWriteOffTarget`; both require
  the counterparty without a public profile and an empty receiver link.

## Validation Plan

- Delete with a pending friend balance and confirm the creditor sees the debt as
  “Usuario eliminado” and can close it.
- Delete owning a group: choose a successor, confirm the transfer, the leave and the
  remaining members' view.
- Delete with a group debt and close it from the remaining participant.
- Confirm the deleted profile, account and personal data are gone and the shared rows stay.
- Regenerate the snapshot, open `/legal` and compare with the published page.
- Run the four verification commands plus `npm run test:rules`.
