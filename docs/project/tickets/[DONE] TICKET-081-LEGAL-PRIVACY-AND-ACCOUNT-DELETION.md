# [DONE] TICKET-081 - Legal, Privacy and Account Deletion (Android V1)

**Type:** Compliance / Feature
**Priority:** Critical
**Status:** ✅ Done (02/12/2026)
**Related:** TICKET-002, TICKET-006, TICKET-007, TICKET-009, TICKET-010, TICKET-013, TICKET-047, TICKET-052, TICKET-074, TICKET-040, TICKET-076, TICKET-082, TICKET-083
**Sprint:** V1 / Phase 8 (code scope closed; legal publication and release declarations moved to TICKET-083)

## Description

Close the legal and privacy gap before the Android V1 release. Google Play requires a
public privacy policy and a data-deletion path for apps that create accounts, and the
app currently has neither. The ticket delivers the legal pages, the store declarations,
the in-app access to them and an account-deletion flow that is only available when every
friend and group balance is settled.

The scope is Android V1. The web version is future work and is tracked separately in
TICKET-082; this ticket must still document the data map and the shared-data policy so
the web work does not start from zero.

**Closure note (02/12/2026):** the code and in-app legal scope is done. Public hosting,
controller placeholders, counsel review and the Play Store declarations moved to
[TICKET-083](TICKET-083-FUTURE-LEGAL-PUBLICATION-AND-REVIEW.md); the app renders the
bundled drafts natively and does not depend on the public host.

## Requirements

### Legal documents and public pages

- [x] Draft a **privacy policy** covering the data controller, purposes, legal bases,
      categories of data, recipients/subprocessors, international transfers, retention,
      security, data-subject rights, complaint authority, age policy and contact.
- [x] Draft **terms of use** and a **legal notice** (controller identity, contact,
      jurisdiction, acceptable use, availability, liability limits, intellectual
      property and termination).
- [x] Cover the real data map: account and profile, wallets, movements, transfers,
      categories, friends and requests, shared expenses, settlements, groups, group
      expenses and group settlements, notifications, device tokens, local cache,
      diagnostic logs and push delivery metadata.
- [x] Name the subprocessors that actually receive data: Google Firebase
      (Authentication, Firestore, Cloud Functions when deployed) and Expo Push Service.
      Document the Google/Expo data-processing terms and the international-transfer
      position.
- [x] Explain the push-notification consent in plain language, state that notifications
      are transactional (settlements, requests, group events) and that no marketing is
      sent in V1.
- [x] Explain account deletion, the settled-balance requirement and the shared-data
      policy (see below).
- [x] Provide Spanish and English versions of the three documents, with the Spanish
      version as the legally binding one unless counsel says otherwise.
- [x] Publish the documents at stable public URLs suitable for the Play Store listing.
      **Deferred to TICKET-083 (legal publication, owner data and counsel review).** The
      pages are prepared in `docs/legal/` and the app renders them natively.
- [x] Add an in-app entry to the privacy policy and terms from **Settings** and from the
      login/verification surface without requiring a signed-in session.
- [x] Complete the Google Play **Data safety** form and the privacy-policy URL with the
      same data map; declare the account-deletion URL. **Deferred to TICKET-083.** The
      matching `data-safety.md` and URL list are ready in `docs/legal/`.
- [x] Record that the texts are a technical draft and must be reviewed by qualified legal
      counsel before publication. No inventor/dummy company data is committed.

### Account deletion flow

- [x] Add a danger action **Eliminar cuenta** at the bottom of **Ajustes**, separated
      from logout.
- [x] Add a dedicated route/screen `/account-deletion` that re-asks the user to confirm,
      explains that deletion is permanent and shows the settled-balance notice.
- [x] Define **“todas las cuentas saldadas”** as: every 1:1 friend balance is zero in
      every currency AND the user's own net in every group is zero in every currency.
      Debts between other group members do not block the deletion.
- [x] Derive the condition from live data (not a cached flag): friends, groups and their
      ledgers. Recompute on focus and immediately before the destructive call.
- [x] When settled: show a success check and enable the final **Eliminar cuenta**
      button. When not settled: show no check, keep the button disabled and list the
      blocking debts per friend/group and currency with a link to settle them.
- [x] Block deletion when the user owns a group with other members until ownership is
      transferred; a group where the user is the only member is deleted as part of the
      purge.
- [x] Require a recent reauthentication (password or Google) before calling
      `deleteUser`; explain why and handle cancellation.
- [x] Be online-only: block deletion while offline or with pending offline changes, and
      tell the user to reconnect/sync first.
- [x] Define and implement the deletion order and idempotent retry:
      1. revoke the device push token;
      2. cancel/delete pending friend requests, group invitations and join requests;
      3. leave/transfer/delete groups according to the rules above;
      4. anonymize or retain the shared ledger entries that belong to other members
         (see the shared-data decision);
      5. hard-delete the user's personal collections (wallets, movements, transfers,
         categories, profile, public profile, notifications, device tokens and local
         cache);
      6. delete the Firebase Auth user;
      7. purge the local SQLite/AsyncStorage data and return to `/login`.
- [x] Add the Firestore rule changes required for the owner purge, or document and
      implement a server-side purge if counsel/security require one. Prefer a client-side
      purge so V1 does not depend on Cloud Functions/Blaze; if a function is used, record
      the Blaze dependency. **Client-side purge implemented; no new function or Blaze
      dependency.**
- [x] Handle partial failures without leaving a half-deleted account: the flow must be
      safe to retry, show a translated error and keep the user informed.
- [x] Confirm that another member's balances, history and settlements are unchanged after
      the deletion, and that the deleted user can no longer sign in or be found by
      email search. **Implemented and covered by the retention/purge tests; the
      two-account device confirmation remains in the Validation Plan.**

### Shared-data decision

- [x] Record the policy for shared and group records that also belong to other members.
      Recommended default: the ledger amounts and dates stay for the other participants,
      while the deleted user's profile, display name and discoverable identity are
      removed or anonymized to **Usuario eliminado**; review the `targetName` snapshots
      in group activity and the `friendUid` references.
- [x] Get the policy reviewed with the legal texts, because erasure and the other
      members' contractual/financial history can conflict. **Deferred to TICKET-083.**
      The policy is recorded in `docs/legal/`.
- [x] Explain the policy in the privacy policy and in the deletion screen.

### Tests and quality

- [x] Add pure helpers for the deletion blockers (friend nets, group nets, ownership)
      and unit tests for every branch.
- [x] Test the service/order/idempotency with fakes and the Firestore operations with
      the existing repository-test pattern.
- [x] Add the deletion copy and accessibility labels to the `settings`/`account`
      namespaces in Spanish and English; no hardcoded strings.
- [x] Keep files at the 150-line soft limit and reuse the shared `ConfirmDialog`,
      `ThemedText` and form-theme tokens.
- [x] Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Acceptance Criteria

- [x] **Ajustes → Eliminar cuenta** opens a dedicated confirmation screen.
- [x] With an unsettled friend or group balance, the screen shows no success check, the
      confirm button is disabled and the blocking debts are listed with a way to settle.
- [x] With every friend balance and the user's own group net at zero, the check
      appears, the button is enabled and reauthentication is required before deletion.
- [x] An owner of a shared group cannot delete the account until ownership is transferred.
- [x] A successful deletion removes the account, personal data, local data and push
      token, and the user can no longer sign in. **Validated on a physical Android
      device (02/12/2026).**
- [x] Other members keep their balances and history, and the deleted user's personal
      identity is not exposed. **Validated on a physical Android device (02/12/2026).**
- [x] The privacy policy, terms and legal notice are reachable from the app and from
      public URLs; the Play Store Data safety form matches the real data map. **In-app
      readers are implemented; the public URLs and Play Console submission are deferred
      to TICKET-083.**
- [x] The shared-data policy and the legal drafts are recorded and reviewed. **Recorded
      in `docs/legal/`; the legal counsel review is deferred to TICKET-083.**
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass.
- [x] The flow is validated on a physical Android device with two accounts, a settled
      pair, an unsettled pair and an owned group. **Validated on 02/12/2026.**

## Implemented

- **Data layer** (`features/account-deletion/`): pure blocker engine
  (`account-deletion-blockers.ts`) for every 1:1 friend net, the viewer's own group net
  and the owned-group blocker; a live status loader over friends, groups and the group
  ledger; a client-side purge repository with chunked batches; an Auth port
  for password/Google reauthentication and `deleteUser`; and an orchestrated,
  idempotent `AccountDeletionService`. No Cloud Function or Blaze dependency was added.
- **Deletion order**: push token → pending friend requests/invitations/join requests →
  group anonymization/leave/sole-member purge → personal collections, profile, public
  profile, notifications and idempotency markers → local purge → Firebase Auth delete →
  final best-effort local purge. The local write revocation is restored if the Auth
  delete or the first local purge fails, so a surviving session can keep writing.
- **Rules** (`firestore.rules`): owner-only purge deletes for transactions, transfers,
  applied mutations, notifications and device tokens; self-delete for `publicProfiles`;
  pending-only participant delete for friend requests; sole-member owner purge for groups,
  their own group ledger rows, invitations, join requests, group codes and activity;
  self-erase of a group-activity `targetName` snapshot; and a narrow creditor branch that
  clears the receiver link of a retained `groupSettlements` row after leaving the group.
  Shared ledgers and friendships are retained.
- **Group blocker narrowed (02/12/2026)**: only the deleting user's own net in each
  group blocks the deletion; a debt between other members is ignored. Decision:
  `session-notes/2026-12-02-account-deletion-own-group-nets.md`.
- **Retained settlements**: before deleting the account's linked incomes, every active
  `settlements`/`groupSettlements` where it is the creditor has its receiver
  wallet/category/movement cleared (revision bumped), so the other member's record never
  keeps a dangling link. A sole-member group purge deletes the account's own ledger rows
  but retains rows created by former members.
- **UI**: Settings danger zone and legal hub with native document readers, a login link to `/legal`, a required terms checkbox with an inline legal link in the registration form, `/account-deletion` with live blockers,
  settle/transfer links, success check, reauthentication (password and Google),
  offline/pending warnings, final confirmation dialog, translated errors and success
  state; `/legal` hub plus login/verify-email footnote links.
- **Copy/i18n**: new `account` and `legal` namespaces in Spanish and English; Settings
  entry copy; no hardcoded strings (`check:copy` audits 391 TSX files).
- **Docs**: `docs/legal/` static site with privacy policy, terms, legal notice and public
  account-deletion pages in Spanish and English, plus `data-safety.md`, publishing
  instructions and the owner placeholder list. Session note:
  `session-notes/2026-12-01-legal-privacy-and-account-deletion-implementation.md`.
- **Verification (02/12/2026)**: `npx tsc --noEmit` clean; `npx expo lint` clean;
  `npx jest` **516 suites / 3519 tests**; `npm run test:coverage` **96.60 % statements,
  90.45 % branches, 97.57 % functions, 97.59 % lines**; `npm run check:copy` clean;
  `npx firebase deploy --only firestore:rules --dry-run` compiled successfully (nothing
  deployed). Legal publication, owner data, counsel review and Play declarations:
  **TICKET-083**. Closure note:
  `session-notes/2026-12-02-ticket-081-closure.md`.

## Deferred to TICKET-083

- Publish `docs/legal/` at stable public URLs for the Play Store listing and the future
  web build.
- Fill the controller identity placeholders and decide the final age policy.
- Get legal counsel review of the privacy policy, terms, legal notice, shared-data
  retention and `targetName` snapshots.
- Complete the Play Console **Data safety** form and declare the privacy-policy and
  account-deletion URLs.
- Confirm the TICKET-081 purge rules are deployed in the release project.
- Keep the native legal snapshot in sync with the published pages.

The two-account device validation was completed on 02/12/2026 and is no longer a
pending manual step.

## Technical Notes

- **Why this blocks V1:** Google Play requires a privacy policy and a data-deletion path
  for account-based apps. Shipping without them risks rejection or removal, and the app
  handles financial data.
- **No cookies in the native app:** Android push and Firebase Auth use OS/SDK storage,
  not browser cookies. This ticket covers privacy and deletion; the web cookie/consent
  work is TICKET-082.
- **Auth deletion:** Firebase `deleteUser` is a client SDK call and requires a recent
  login. Firestore rules still need `request.auth` for the personal purge, so the
  Firestore cleanup must finish before the Auth user is deleted.
- **Existing delete denials:** resolved with owner-only account-purge branches instead of
  an Admin SDK function: `notifications`, `deviceTokens` (known deterministic id, no
  list/get), `appliedMutations`, `transactions`, `transfers`, `publicProfiles`, groups
  whose only member is the owner, their ledger/invitations/join requests/codes/activity,
  and the self-erase of a group-activity `targetName`. The normal UI still soft-deletes
  financial records; rules cannot prove "purge only", so an owner can technically
  hard-delete their own rows. No other user's data or balance is reachable through these
  branches.
- **Existing export:** TICKET-013 (data export) is post-V1. For V1, the privacy policy can
  explain how to request a copy by email; an in-app export can arrive later without
  blocking deletion.
- **Shared records:** never delete another member's ledger rows just because one
  participant leaves. Deleting `sharedExpenses`, `settlements`, `groupExpenses` or
  `groupSettlements` would silently change other users' balances, which violates the
  money invariants.
- **Legal texts:** this ticket defines the structure and placeholders. The actual
  controller identity, address, contact and jurisdiction must be supplied by the owner;
  the drafts are not a substitute for legal review.

## Open Decisions

- **Open:** final data-controller identity: individual or company, legal name, NIF/CIF,
  address, contact email and jurisdiction.
- **Open:** final public host and URL confirmation. The site is prepared for
  `https://ifmcode.github.io/MisGastos/legal`; the app renders the bundled documents
  natively and does not depend on the host.
- **Open:** legal counsel confirmation of the shared-data retention/anonymization policy
  and whether the `targetName` snapshots may stay null (anonymized) or must be erased
  with another mechanism.
- **Resolved in the draft:** full Spanish and English versions at launch, Spanish binding;
  the controller may replace this with a reviewed summary before publication.

## Validation Plan

- Create two accounts with a settled 1:1 debt and a settled group; confirm the check and
  the enabled button.
- Create an unsettled 1:1 debt and an unsettled group; confirm the missing check, the
  disabled button and the debt list.
- As the owner of a group with another member, confirm the ownership blocker.
- Reauthenticate, delete, and confirm the account cannot sign in, `publicProfiles` no
  longer exposes it and the other member keeps the same balances and history.
- Repeat with the app offline and with pending offline changes; confirm the flow is
  blocked with a clear message.
- Open the privacy policy and terms from Settings and from login; check the public URLs
  and the Play Data safety form.
- Run the four verification commands.

## Dependencies

- TICKET-006 profile (display name and account data)
- TICKET-007 friends and TICKET-009/010 shared expenses, groups and settlements (balance
  blockers and shared-data policy)
- TICKET-047 notifications and TICKET-052 device tokens (purge/revoke)
- TICKET-074 final Settings design (the deletion entry must match the visual system)
- TICKET-040 Storybook closes V1 after this ticket
