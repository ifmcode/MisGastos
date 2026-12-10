# Deleted accounts: safe labels, creation blocks and orphan payments (TICKET-091)

**Date:** 09/12/2026
**Ticket:** TICKET-091 (closed 09/12/2026)
**Status:** implemented and verified; rules pending deployment
**Related:** TICKET-081, TICKET-087, TICKET-088, TICKET-092

## 1. Context

TICKET-087 deletes the account, the public profile and the email, keeps the shared ledger
with a pseudonymous uid and retains the friendship. Three gaps survived that purge:

- the display helpers fell back to the uid, so a missing profile could print a raw id in a
  dialog, a picker, a moderation surface or a notification;
- the app still allowed creating a new shared expense or a group invitation for the deleted
  account, although nobody could answer or pay;
- the orphan-debt section hid the settlement flow and offered only **Cerrar saldo**, even
  when money had changed hands outside the app.

The product decision (preserve only the last display name, never the email) and the data
model belong to
[`2026-12-09-deleted-account-name-retention.md`](2026-12-09-deleted-account-name-retention.md)
(the TICKET-092 ADR). This ticket implements the guards without storing any new data.

## 2. Decisions

### 2.1 Labels never fall back to the uid

`getFriendDisplayName` resolves the display name, then the normalized email, then `""`. The
new `getFriendDisplayLabel(source, deletedLabel, preservedName?)` returns the live name, the
preserved name when present (ready for TICKET-092) or the translated «Cuenta eliminada»
copy. `Friend.deleted`, `FriendRequestItem.deleted` and `GroupMember.deleted` mark a missing
public profile, and the copy lives in the feature namespaces.

Consumers audited: friend removal dialog, settlement create and detail, shared-expense
picker and friends util, group members/balances/activity resolvers, group moderation,
invitations and requests, friend detail header and the notification rows and banner. The uid
stays as a route key and sort tie-breaker, never as a label, accessibility value or
notification.

### 2.2 New shared expenses are blocked in the service and the rules

`assertSharedExpenseCounterpartyIsLive` throws `FRIEND_DELETED` in `createExpense`; the
`sharedExpenses` create rule also requires `exists(publicProfiles/{counterparty})`. One extra
document read fits the budget. The create FAB is hidden with `header.deleted` and an
explanatory notice replaces it, and the friend picker drops the deleted account.

Reading, editing and soft-deleting the historical rows stays allowed: history is not new
debt, and the product may still need to correct or remove an old record. This is an explicit
decision, not an omission.

### 2.3 Group invitations: service and UI enforce it, the rule does not

The service rejects a deleted invitee with `FRIEND_DELETED` using a batched profile read, and
the picker excludes `friend.deleted`. The rule is **not** changed: a full invitation batch is
19 creates and the create rule already spends one friendship read per invitation, so adding a
per-invitation `publicProfiles` read would break the document-read budget.

Accepted gap: a hand-crafted invitation to a deleted account can still be written. It
reserves a seat but nobody can accept it. A rules test documents the gap so it stays visible.

### 2.4 Orphan payments in both directions, without a notification

The orphan-debt section offers **Registrar pago**, which reuses the settlement form and
service, next to **Cerrar saldo**, per currency and in both directions; neither action hides
the other. `settlement-create.ts` skips the notification when the counterparty has no profile,
because there is no recipient and the push token is gone. The debt bound stays in place (a
settlement never exceeds the outstanding debt, integer cents, no redistribution) and the
creditor keeps the optional income-wallet link.

### 2.5 Missing profile as the proxy for a deleted account

There is no tombstone document: `publicProfiles` missing means deleted. That keeps the
TICKET-087 signal and stores nothing new. Trade-off accepted: a live account that has not
published its profile yet is treated the same way until its next profile sync, so creating a
shared expense with it is blocked in that window. The alternative (a tombstone) would broaden
retention and add a field, which belongs to TICKET-092's legal review, not here.

## 3. Tests and verification

- Unit: label helper (missing profile, no name, name present, preserved name), the create
  guard, invitations, the skipped notification, group activity and members, eligibility and
  the FAB menu.
- Rules: `test/rules/ticket-091.deleted-accounts.test.ts` — live create allowed, deleted
  denied, historical soft delete allowed, reverse orphan settlement allowed and the
  invitation gap documented. Rules suite: 4 files / 39 tests.
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (551 suites / 3861 tests),
  `npm run check:copy` (422 TSX), `npm run test:rules` (39/39) and the compiled rules
  dry-run pass.
- Reviewer `changes requested`; the two majors (group resolvers and rules tests), the banner,
  the requests, the `unavailable` hint and the nits were fixed. No privacy, money or ownership
  blockers remain.

## 4. Pending

- The rules are **not deployed**; run `npm run firebase-deploy:rules` before the release.
- Two-account manual validation (visible uid surfaces, blocked create and invitation, orphan
  payment in each direction, no notification, creditor wallet link) is tracked in TICKET-090.
- No legal change and no new retention here; the preserved display name, the red tag and the
  legal texts are TICKET-092.
