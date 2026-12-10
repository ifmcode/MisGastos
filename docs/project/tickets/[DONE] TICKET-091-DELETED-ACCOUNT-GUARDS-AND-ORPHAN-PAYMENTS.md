# [DONE] TICKET-091 - Deleted accounts: safe labels, blocked new shared records and orphan payments

**Type:** Privacy / UX / Security
**Priority:** High
**Status:** ✅ Done (09/12/2026)
**Related:** TICKET-081, TICKET-087, TICKET-088, TICKET-092
**Sprint:** V1 / Phase 8 (before TICKET-074 and TICKET-090)

## Description

After TICKET-087 a deleted account keeps only a pseudonymous uid in the shared ledger, its
public profile and email are gone, and the remaining participant can close an orphan balance
with a write-off. Three gaps survive that closure.

The display helpers still return the uid when the profile is missing, so the friend detail,
the removal dialog, the settlement screens, the pickers, the moderation surfaces and the
notification banner can print a raw uid as if it were a name. A deleted friend is otherwise
shown as «Usuario eliminado».

Because the friendship is retained, the app still lets the surviving participant create a
**new** shared expense or invite the deleted account to a group, even though nobody can
answer or pay on the other side.

The orphan-debt section hides the settlement flow and offers only **Cerrar saldo**, although
the surviving participant may have paid or been paid outside the app and needs to record it.

This ticket closes those three gaps without changing retention: no new data is stored, the
email and the public profile keep being deleted, and preserving the last known display name
stays in TICKET-092.

## Requirements

### Safe labels

- [x] No uid is rendered in screens, dialogs, accessibility labels or hints, or notification
      copy; audit every consumer of `getFriendDisplayName`
- [x] Add a label helper that returns «Cuenta eliminada» when the public profile is missing
      and never falls back to the uid; the copy lives in the translation namespaces with
      es/en parity
- [x] Audit the name resolvers: friend removal dialog (`use-friend-removal.ts`), settlement
      create and detail (`use-settlement-create-screen.ts`,
      `use-settlement-detail-screen.ts`), friend and group pickers, invitations and requests,
      the moderation surfaces and the notification banner
- [x] Group name resolvers (members, balances, activity and pickers) use the same helper
- [x] Delete or repurpose the uid fallback so a future screen cannot reintroduce it

### Shared expenses

- [x] Block creating a **new** shared expense when the counterparty has no
      `publicProfiles`: stable `FRIEND_DELETED` code from the service, translated copy in the
      locale files, never a sentence from the domain
- [x] Add `exists(publicProfiles/{otherUid})` to the `sharedExpenses` create rule, provided
      it stays inside the rules document-read budget; the service guard is the primary block
- [x] Hide or disable the create FAB and drop the deleted account from the friend picker with
      an explanation, not a dead button
- [x] Keep read, edit and delete of the historical records allowed for their participants,
      and document the decision

### Group invitations

- [x] Exclude deleted accounts from the invitation picker and reject them in the service with
      a stable code
- [x] Explain the rules-read budget limitation: a full invitation batch is 19 creates and the
      create rule already spends one friendship read per invitation, so a per-invitation
      `publicProfiles` read would break the batch; do not add the check to the rule when it
      does not fit, and record the accepted gap (a hand-crafted invitation can still be
      written to a deleted account while the service and the UI refuse it)

### Orphan debt payments

- [x] Add **Registrar pago** in both directions to the orphan-debt section, reusing the
      settlement form and service
- [x] Keep **Cerrar saldo** (write-off) available next to it; neither action hides the other
- [x] Never notify the deleted account; the creditor keeps linking the income wallet when the
      viewer can receive the money
- [x] Keep the money invariants: integer cents, a settlement never exceeds the outstanding
      debt, no redistribution between participants

### No legal change

- [x] Store no new field: no retained name, no retained email and no new legal copy; the
      profile and the email keep being deleted with the account
- [x] Record in the ticket and the session note that the retained display name and the legal
      texts are TICKET-092

### Tests and verification

- [x] Unit tests for the label helper (missing profile, no name, name present), the blocking
      service, a settlement whose counterparty is deleted in both directions, and the absence
      of a notification for the deleted uid
- [x] Rules tests for the denied shared-expense create and the allowed orphan settlement, plus
      the invitation path as decided
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass

## Acceptance Criteria

- [x] A deleted friend never exposes a uid in any text, dialog, accessibility label or
      notification
- [x] A new shared expense cannot be created with a deleted account
- [x] A deleted account cannot be invited to a group
- [x] The historical shared records stay readable, editable and deletable by their
      participants
- [x] The orphan-debt section offers **Registrar pago** in both directions and **Cerrar saldo**
- [x] The tests cover the allowed and denied paths, including a payment with a deleted
      counterparty
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass

## Implemented (09/12/2026)

### Labels

- `getFriendDisplayName` no longer falls back to the uid: it resolves the display name, then
  the normalized email, then `""` (`features/friends/utils/friend-display.ts`). The new
  `getFriendDisplayLabel(source, deletedLabel, preservedName?)` returns the live name, the
  preserved name when present (ready for TICKET-092) or the caller-provided
  «Cuenta eliminada» copy.
- `Friend.deleted` and `FriendRequestItem.deleted` (`features/friends/types/friend.types.ts`)
  plus `GroupMember.deleted` (`features/groups/types/group-membership.types.ts`) mark a
  missing public profile; the copy lives in the feature namespaces (`friends.deletedUser`,
  `details.deletedUser`).
- Audited and corrected every consumer: friend removal dialog (`use-friend-removal.ts`),
  settlements (`use-settlement-create-screen.ts`, `use-settlement-detail-screen.ts`), the
  shared-expense picker and the shared-expense friends util, the group members, balances,
  activity and pickers resolvers, the moderation hook (`use-group-member-moderation.ts`),
  invitations and requests (`friend-request-row.tsx`), the friend detail header and the
  notification rows and banner (`notification-rows.ts`, `use-notification-actor-name.ts`,
  `use-notification-banner.ts`). No uid is rendered in text, accessibility label/hint or
  notification copy.

### Shared expenses

- `assertSharedExpenseCounterpartyIsLive` throws `FRIEND_DELETED` in `createExpense`
  (`features/shared-expenses/services/shared-expense-persist.ts`), with the translated
  `sharedExpenses.errors.FRIEND_DELETED` copy in es/en.
- The `sharedExpenses` create rule requires `exists(publicProfiles/{counterparty})`. Editing,
  reading and soft-deleting the historical rows stays allowed: that is an explicit decision,
  because history is not new debt.
- The create FAB is hidden when `header.deleted` and an explanatory notice replaces it; the
  friend picker drops the deleted account instead of offering a dead action.
- Accepted trade-off: "profile missing" is the proxy for a deleted account, so a live account
  that has not published its profile yet is also blocked until its next profile sync.

### Group invitations

- The service rejects a deleted invitee with `FRIEND_DELETED` using a batched profile read
  (`features/groups/services/group-friendship.ts`), and the picker/selector excludes
  `friend.deleted`.
- The rule is unchanged: a full invitation batch is 19 creates and the create rule already
  spends one friendship read per invitation, so a per-invitation `publicProfiles` read would
  break the document-read budget. The accepted gap (a hand-crafted invitation to a deleted
  account can still be written) is covered by a rules test that documents it.

### Orphan payments

- `settlement-create.ts` skips the notification when the counterparty has no profile and keeps
  the debt bound and the creditor wallet link.
- The orphan-debt section (`friend-orphan-debt-section.tsx`) offers **Registrar pago**, which
  opens `/social/settlements/new?friendUid=…&currency=…`, and **Cerrar saldo** per currency,
  in both directions; neither action hides the other.

### Tests

- Unit tests for the label helper (missing profile, no name, name present and preserved name),
  the create guard, invitations, the skipped notification, group activity and members,
  eligibility and the FAB menu.
- `test/rules/ticket-091.deleted-accounts.test.ts`: create with a live counterparty allowed,
  deleted counterparty denied, historical soft delete allowed, reverse orphan settlement
  allowed and the invitation gap documented. Rules suite: 4 files / 39 tests.

### Verification

`npx tsc --noEmit`, `npx expo lint`, `npx jest` (551 suites / 3861 tests),
`npm run check:copy` (422 TSX), `npm run test:rules` (39/39) and the compiled rules dry-run.

### Review

Reviewer `changes requested`; the two majors (group resolvers and rules tests) were fixed
together with the banner, the requests, the `unavailable` hint and the nits. No privacy,
money or ownership blockers remain.

### Open / deployment

The rules are **not deployed** (`npm run firebase-deploy:rules`); the two-account manual
validation is tracked inside TICKET-090. No legal change and no new retention: the retained
display name stays in TICKET-092.

Note: [`2026-12-09-deleted-account-guards.md`](../development-notes/session-notes/2026-12-09-deleted-account-guards.md).

## Technical Notes

- Display and labels: `features/friends/utils/friend-display.ts`,
  `features/social/hooks/use-friend-removal.ts`,
  `features/settlements/hooks/use-settlement-create-screen.ts`,
  `features/settlements/hooks/use-settlement-detail-screen.ts`,
  `features/notifications/hooks/use-notification-banner.ts`.
- Groups: the member, balance, activity and picker resolvers under `features/groups/` and
  `features/group-expenses/`.
- Shared expenses: `features/shared-expenses/services/shared-expense-persist.ts` and the
  `sharedExpenses` block of `firestore.rules`.
- Invitations: the `groupInvitations` block of `firestore.rules` (one friendship read per
  invitation, 19-invite batch budget) and the invitation flow in `features/groups/`.
- Orphan debt: `features/social/components/friend-orphan-debt-section.tsx`,
  `features/social/hooks/use-friend-write-off.ts`,
  `features/settlements/services/settlement-guards.ts`,
  `features/settlements/services/settlements.service.ts` (the write-off path added by
  TICKET-087).
- TICKET-092 changes the label to the preserved name plus the red «Cuenta eliminada» tag; keep
  the resolver contract ready for that input and do not store the name here.
- The rules for TICKET-087 are deployed; any rule change in this ticket is manual.

## Validation Plan

- Two accounts with a shared expense and a group in common; delete one of them.
- Check the friend list, the friend detail, the removal dialog, the settlement screens, the
  group member list, the activity, the pickers and a notification for a visible uid.
- Try to create a new shared expense and a new group invitation with the deleted account and
  confirm both are blocked with a translated message.
- Register a payment in each direction on the orphan debt, then close the remaining balance
  with **Cerrar saldo** and confirm the active balance reaches zero.
- Confirm the deleted account receives no notification and that the creditor wallet link
  still works.
- Run the four verification commands and `npm run test:rules`.
