# TICKET-081 closure: implementation done, legal release moved to TICKET-083

> Date: 02/12/2026
> Status: TICKET-081 `✅ Done (02/12/2026)`; legal publication, owner data, counsel review
> and Play declarations deferred to TICKET-083.
> Related: `tickets/[DONE] TICKET-081-LEGAL-PRIVACY-AND-ACCOUNT-DELETION.md`,
> `tickets/[DONE] TICKET-083-FUTURE-LEGAL-PUBLICATION-AND-REVIEW.md`,
> [`2026-12-01-legal-privacy-and-account-deletion-implementation.md`](2026-12-01-legal-privacy-and-account-deletion-implementation.md),
> [`2026-12-02-account-deletion-own-group-nets.md`](2026-12-02-account-deletion-own-group-nets.md).

## Decision

TICKET-081 is closed for the code and in-app legal scope. The remaining work is not
implementation:

- publishing `docs/legal/` at stable public URLs for the Play Store and the future web
  build;
- filling the controller identity placeholders and deciding the age policy;
- legal counsel review of the privacy policy, terms, legal notice and shared-data
  retention;
- the Play Console Data safety form and the privacy/account-deletion URLs;
- confirming the purge rules are deployed in the release project.

That work moved to **TICKET-083**, so TICKET-081 does not pretend the public URLs or the
legal review are done. The app already renders the bundled legal drafts natively, so the
in-app legal experience does not depend on the public host.

## Device validation

The user confirmed the account-deletion flow was validated on a physical Android device
with two accounts, a settled pair, an unsettled pair and an owned group. The acceptance
criterion and the related success/other-member criteria are checked in the ticket.

## Closed scope

- Account deletion data layer, service, UI, blockers and rules.
- In-app legal hub and native readers for privacy, terms, legal notice and deletion.
- Login legal link, registration terms consent, Settings legal/danger entries.
- “Usuario eliminado” rendering for retained friendships and group members.
- Tests and verification: `tsc`, `lint`, 516 suites / 3519 tests, coverage
  96.60 / 90.45 / 97.57 / 97.59, `check:copy` 391 TSX and the rules dry-run.

## Consequences

- The roadmap phase item is ticked. After the same-day Phase 8 reorder, **Current Focus**
  moves to TICKET-013 (then TICKET-053, TICKET-083, TICKET-074 and TICKET-040).
- TICKET-083 is the release/legal follow-up; it must be completed before the Google Play
  submission even though it is outside the code V1 scope.
- TICKET-082 (web cookies/consent) consumes the published legal pages from TICKET-083.
- The Firestore rules remain **pending deployment**; TICKET-083 records that release
  prerequisite.
