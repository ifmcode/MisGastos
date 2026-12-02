# Legal, privacy and account deletion for the Android V1 (decision record)

> **Superseded on 02/12/2026:** the group condition was narrowed to the deleting
> user's own net. A debt between other group members no longer blocks the
> account deletion; see the addendum in
> [`2026-12-01-legal-privacy-and-account-deletion-implementation.md`](2026-12-01-legal-privacy-and-account-deletion-implementation.md).

**Date:** 30/11/2026
**Scope:** docs only — TICKET-081 (V1 Android) and TICKET-082 (post-V1 web) created; roadmap, README and project memory updated
**Status:** decided, not implemented

## Context

The Android V1 release has no privacy policy, terms of use, legal notice or
account-deletion flow. This is a Google Play release blocker for an app that
creates accounts and handles financial and shared financial data, and it is also
a GDPR/RGPD gap. The web version is future work, but the user wants a single
ticket where the browser-specific work (cookies, storage and consent) can be
collected without forgetting it.

The user confirmed:

- V1 publishes on **Android only**;
- the **web version is future**, but it needs its own living ticket;
- account deletion must require **every friend and group balance settled**;
- the legal texts need help to be drafted.

## Decisions

### 1. TICKET-081 is a V1 closeout item

TICKET-081 covers the Android V1 legal pages, the Play Store declarations and
the account-deletion flow. It is placed in Phase 8 **before TICKET-040**, so V1
does not ship without it, and it can run in parallel with the visual redesign
(TICKET-074).

The legal pages are static documents with public URLs (GitHub Pages, Firebase
Hosting or an existing site). They do not require Cloud Functions or Blaze.
Spanish is the binding version, with an English version or a reviewed English
summary for the app's English users.

### 2. Account deletion is settled-balance gated

The flow lives in **Ajustes → Eliminar cuenta** and opens a dedicated screen. The
screen asks for a second confirmation, explains that deletion is permanent and
shows the settled-balance notice:

- **settled** = every 1:1 friend balance is zero in every currency **and** every
  group member net is zero in every currency;
- a check appears and the confirm button is enabled only then;
- otherwise there is no check, the button is disabled and the blocking debts are
  listed per friend/group and currency with a link to settle;
- a group owner with other members must transfer ownership first; a group with
  only the user is deleted with the account;
- the flow is online-only, requires a recent reauthentication and is idempotent
  on partial failure;
- the local SQLite/AsyncStorage data and the device push token are purged, and
  the Firebase Auth user is deleted last, after the Firestore purge that still
  needs `request.auth`.

### 3. Shared records are retained and anonymized by default

Deleting a participant's `sharedExpenses`, `settlements`, `groupExpenses` or
`groupSettlements` would silently change other members' balances and violate the
money invariants. The recommended default is:

- keep the ledger amounts, dates and the other participants' data;
- remove the deleted user's profile, public profile and discoverable identity;
- render the deleted user as **Usuario eliminado** and review the `targetName`
  snapshots in group activity and the `friendUid` references;
- explain this retention in the privacy policy and on the deletion screen;
- have legal counsel confirm the erasure/legitimate-interest balance.

### 4. Web privacy is TICKET-082, after TICKET-076

TICKET-082 is a living post-V1 ticket for the web build: cookie/storage inventory,
strictly-necessary classification, consent banner only when non-essential storage
exists, cookie policy, web privacy/terms pages and consent-gated analytics
(including FullStory, TICKET-078).

## Data map to cover in the legal texts

- Account: email, password (hashed by Firebase Auth), Google identity, display
  name, preferred currency, theme and language preferences.
- Personal finance: wallets, movements, transfers, categories and balances.
- Social: friends, friend requests, public profile projection, shared expenses,
  settlements and their participants.
- Groups: groups, invitations, join requests, members, group expenses, group
  settlements and activity history.
- Notifications: in-app notifications, read/seen stamps, push device tokens,
  platform, locale and delivery markers.
- Local data: SQLite cache, outbox, conflicts, AsyncStorage preferences and logs.
- Recipients/subprocessors: Google Firebase (Authentication, Firestore, Cloud
  Functions when deployed) and Expo Push Service.
- Retention: account lifetime; deletion removes personal data; shared ledger rows
  stay for the other members under the anonymization policy; backups/logs follow
  the provider retention.
- Legal bases: contract (service), consent (push permission and future analytics),
  legitimate interest (security, fraud prevention) and legal obligations.
- Rights: access, rectification, erasure, restriction, portability, objection and
  complaint to the supervisory authority (AEPD in Spain).
- Age: to be decided by the controller (18+ recommended for a financial app).

## Data still needed from the owner

- Legal identity: individual or company, legal name, NIF/CIF, address, contact
  email and jurisdiction.
- Public hosting URL for the legal pages and the deletion URL for Play.
- Whether the texts are only Spanish or Spanish + English at launch.
- The age policy and whether the app is free.
- Confirmation of the shared-data anonymization policy.
- Legal counsel review before publication.

## Open questions

- Does the owner have a company/legal entity or publish as an individual?
- Should the privacy policy include an email-based data-export request until
  TICKET-013 ships?
- Does the group-activity `targetName` snapshot need to be erased or can it stay
  as an anonymized audit value?
- Which static host will serve the legal pages?

## Next

1. Finish TICKET-074 (current focus).
2. Implement TICKET-081 before TICKET-040.
3. Keep TICKET-082 as the web checklist after TICKET-076.
4. Draft the legal texts once the controller identity and legal review path are
   available.
