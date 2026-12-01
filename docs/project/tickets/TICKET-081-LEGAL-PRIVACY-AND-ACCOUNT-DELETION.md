# TICKET-081 - Legal, Privacy and Account Deletion (Android V1)

**Type:** Compliance / Feature
**Priority:** Critical
**Status:** ⏳ Pending
**Related:** TICKET-002, TICKET-006, TICKET-007, TICKET-009, TICKET-010, TICKET-013, TICKET-047, TICKET-052, TICKET-074, TICKET-040, TICKET-076, TICKET-082
**Sprint:** V1 / Phase 8 (blocking the Play Store submission; can run in parallel with TICKET-074)

## Description

Close the legal and privacy gap before the Android V1 release. Google Play requires a
public privacy policy and a data-deletion path for apps that create accounts, and the
app currently has neither. The ticket delivers the legal pages, the store declarations,
the in-app access to them and an account-deletion flow that is only available when every
friend and group balance is settled.

The scope is Android V1. The web version is future work and is tracked separately in
TICKET-082; this ticket must still document the data map and the shared-data policy so
the web work does not start from zero.

## Requirements

### Legal documents and public pages

- [ ] Draft a **privacy policy** covering the data controller, purposes, legal bases,
      categories of data, recipients/subprocessors, international transfers, retention,
      security, data-subject rights, complaint authority, age policy and contact.
- [ ] Draft **terms of use** and a **legal notice** (controller identity, contact,
      jurisdiction, acceptable use, availability, liability limits, intellectual
      property and termination).
- [ ] Cover the real data map: account and profile, wallets, movements, transfers,
      categories, friends and requests, shared expenses, settlements, groups, group
      expenses and group settlements, notifications, device tokens, local cache,
      diagnostic logs and push delivery metadata.
- [ ] Name the subprocessors that actually receive data: Google Firebase
      (Authentication, Firestore, Cloud Functions when deployed) and Expo Push Service.
      Document the Google/Expo data-processing terms and the international-transfer
      position.
- [ ] Explain the push-notification consent in plain language, state that notifications
      are transactional (settlements, requests, group events) and that no marketing is
      sent in V1.
- [ ] Explain account deletion, the settled-balance requirement and the shared-data
      policy (see below).
- [ ] Provide Spanish and English versions of the three documents, with the Spanish
      version as the legally binding one unless counsel says otherwise.
- [ ] Publish the documents at stable public URLs suitable for the Play Store listing.
      Static hosting is enough (GitHub Pages, Firebase Hosting or an existing site); no
      Blaze plan is required for static pages.
- [ ] Add an in-app entry to the privacy policy and terms from **Settings** and from the
      login/verification surface without requiring a signed-in session.
- [ ] Complete the Google Play **Data safety** form and the privacy-policy URL with the
      same data map; declare the account-deletion URL.
- [ ] Record that the texts are a technical draft and must be reviewed by qualified legal
      counsel before publication. No inventor/dummy company data is committed.

### Account deletion flow

- [ ] Add a danger action **Eliminar cuenta** at the bottom of **Ajustes**, separated
      from logout.
- [ ] Add a dedicated route/screen `/account-deletion` that re-asks the user to confirm,
      explains that deletion is permanent and shows the settled-balance notice.
- [ ] Define **“todas las cuentas saldadas”** as: every 1:1 friend balance is zero in
      every currency AND every group member net is zero in every currency, for every
      group the user belongs to.
- [ ] Derive the condition from live data (not a cached flag): friends, groups and their
      ledgers. Recompute on focus and immediately before the destructive call.
- [ ] When settled: show a success check and enable the final **Eliminar cuenta**
      button. When not settled: show no check, keep the button disabled and list the
      blocking debts per friend/group and currency with a link to settle them.
- [ ] Block deletion when the user owns a group with other members until ownership is
      transferred; a group where the user is the only member is deleted as part of the
      purge.
- [ ] Require a recent reauthentication (password or Google) before calling
      `deleteUser`; explain why and handle cancellation.
- [ ] Be online-only: block deletion while offline or with pending offline changes, and
      tell the user to reconnect/sync first.
- [ ] Define and implement the deletion order and idempotent retry:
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
- [ ] Add the Firestore rule changes required for the owner purge, or document and
      implement a server-side purge if counsel/security require one. Prefer a client-side
      purge so V1 does not depend on Cloud Functions/Blaze; if a function is used, record
      the Blaze dependency.
- [ ] Handle partial failures without leaving a half-deleted account: the flow must be
      safe to retry, show a translated error and keep the user informed.
- [ ] Confirm that another member's balances, history and settlements are unchanged after
      the deletion, and that the deleted user can no longer sign in or be found by
      email search.

### Shared-data decision

- [ ] Record the policy for shared and group records that also belong to other members.
      Recommended default: the ledger amounts and dates stay for the other participants,
      while the deleted user's profile, display name and discoverable identity are
      removed or anonymized to **Usuario eliminado**; review the `targetName` snapshots
      in group activity and the `friendUid` references.
- [ ] Get the policy reviewed with the legal texts, because erasure and the other
      members' contractual/financial history can conflict.
- [ ] Explain the policy in the privacy policy and in the deletion screen.

### Tests and quality

- [ ] Add pure helpers for the deletion blockers (friend nets, group nets, ownership)
      and unit tests for every branch.
- [ ] Test the service/order/idempotency with fakes and the Firestore operations with
      the existing repository-test pattern.
- [ ] Add the deletion copy and accessibility labels to the `settings`/`account`
      namespaces in Spanish and English; no hardcoded strings.
- [ ] Keep files at the 150-line soft limit and reuse the shared `ConfirmDialog`,
      `ThemedText` and form-theme tokens.
- [ ] Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Acceptance Criteria

- [ ] **Ajustes → Eliminar cuenta** opens a dedicated confirmation screen.
- [ ] With an unsettled friend or group balance, the screen shows no success check, the
      confirm button is disabled and the blocking debts are listed with a way to settle.
- [ ] With every friend and group balance at zero, the check appears, the button is
      enabled and reauthentication is required before deletion.
- [ ] An owner of a shared group cannot delete the account until ownership is transferred.
- [ ] A successful deletion removes the account, personal data, local data and push
      token, and the user can no longer sign in.
- [ ] Other members keep their balances and history, and the deleted user's personal
      identity is not exposed.
- [ ] The privacy policy, terms and legal notice are reachable from the app and from
      public URLs; the Play Store Data safety form matches the real data map.
- [ ] The shared-data policy and the legal drafts are recorded and reviewed.
- [ ] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass.
- [ ] The flow is validated on a physical Android device with two accounts, a settled
      pair, an unsettled pair and an owned group.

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
- **Existing delete denials:** several collections keep `delete: false` on purpose
  (`notifications`, `deviceTokens`, `appliedMutations`, group activity). The ticket must
  either add an owner-only, account-purge branch or use an Admin SDK function; this is a
  security decision, not a UI detail.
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

- Final data-controller identity: individual or company, legal name, NIF/CIF, address,
  contact email and jurisdiction.
- Public hosting URL for the legal pages and the account-deletion URL.
- Exact shared-data retention/anonymization policy (recommended above) and whether the
  legal counsel requires deleting or keeping the activity `targetName` snapshots.
- Whether the legal pages need an English version at launch or only Spanish with an
  English summary.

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
