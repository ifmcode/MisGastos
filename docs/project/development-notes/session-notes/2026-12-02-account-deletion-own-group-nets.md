# Account deletion: only the user's own group nets block (TICKET-081)

> Date: 02/12/2026
> Status: decision applied; TICKET-081 closed on 02/12/2026. Publication, owner data,
> counsel review and Play declarations moved to TICKET-083.
> Related: `tickets/[DONE] TICKET-081-LEGAL-PRIVACY-AND-ACCOUNT-DELETION.md`,
> [`2026-12-01-legal-privacy-and-account-deletion-implementation.md`](2026-12-01-legal-privacy-and-account-deletion-implementation.md)
> and the superseded note [`2026-11-30-legal-privacy-and-account-deletion.md`](2026-11-30-legal-privacy-and-account-deletion.md).

## Context

The first implementation followed the ticket's literal wording: every member's
net in every group had to be zero. That blocked an account when two other
members owed each other money, even though the deleting user was not a party to
that debt. The user rejected that behavior: deletion should only be blocked by
debts where the deleting account is involved.

## Decision

**“Todas las cuentas saldadas”** is now:

- every 1:1 friend balance is zero in every currency; and
- the deleting user's **own** net in every group is zero in every currency.

A debt between other group members does not block the deletion. The user is a
settled member and leaving the group does not change the other members' nets.
The owned-group blocker is unchanged: the owner of a group with other members
must transfer ownership first.

## Changes

- `buildGroupBlockers` emits only the viewer's non-zero net per currency. The
  `memberName` field and the group-member profile read were removed from the
  blocker model and the status loader; `loadStatus` no longer calls
  `getGroupDetail`.
- The deletion screen no longer lists other members' debts and its copy explains
  that only the user's own debts count.
- The legal drafts (account-deletion page, terms and Data safety), the bundled
  legal content, the ticket, README and project memory were updated.
- Tests now cover: another member's debt is ignored, the viewer's net blocks,
  each currency is independent, the owned-group blocker still applies, and the
  deletion service proceeds when only third-party group debt exists.

## Verification (02/12/2026)

- `npx tsc --noEmit`: clean.
- `npx expo lint`: clean.
- `npx jest` / coverage: **516 suites / 3519 tests**; **96.60 % statements,
  90.45 % branches, 97.57 % functions, 97.59 % lines**.
- `npm run check:copy`: clean (**391 TSX**).
- Rules dry-run: compiles; nothing deployed (rules unchanged by this decision).

## Pending

TICKET-081 closed after the device validation; publication, owner data, legal review,
Play declarations and the rule-deployment release check are tracked in TICKET-083.
