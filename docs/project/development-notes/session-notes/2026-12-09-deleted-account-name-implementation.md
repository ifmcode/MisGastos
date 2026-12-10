# Deleted-account display name: implementation (TICKET-092)

**Date:** 09/12/2026
**Ticket:** TICKET-092 - Deleted accounts: preserve the last known display name in shared history
**Status:** implemented and verified; **counsel review of the version 1.1 legal texts pending**, so the ticket stays in progress and nothing is published
**Related:** `2026-12-09-deleted-account-name-retention.md` (design), `2026-12-09-deleted-account-guards.md` (TICKET-091), TICKET-081/087/088

## 1. Data model

- `friendships/{pairId}` adds `requesterName`, `recipientName` and `updatedAt` (legacy maps
  `null` and `createdAt`). The accept transaction reads both `publicProfiles` and writes the
  names; `syncFriendshipNames` refreshes each member's own field from their profile on the
  next app start, only when it changed and only with server data (`getDocsFromServer`). A
  failed sync is ignored so the profile publish is not blocked.
- `groups/{groupId}` adds `memberNames: map<uid, string>` (cap 50). The owner writes their
  name on create, the joiner on invitation/join acceptance and the profile sync writes the
  caller's own key. The map is retained after a member leaves or deletes the account.
- The purge stops nulling `groupActivity.targetName`; legacy null events resolve through the
  group map. The `activity` rule keeps the self-clear as a manual privacy control.
- The local schema moves to v6 (`friendships.requesterName/recipientName`,
  `groups.memberNames`); the social pull carries the fields. No production backfill: the next
  profile sync fills the own name, and a missing one renders only the tag.

## 2. Rules

- `friendships.create` validates both names against the corresponding `publicProfiles`
  (`null` when the profile is missing or has no name), so the accepting side cannot invent
  the other member's name. `friendships.update` allows each member to write only their own
  name field plus `updatedAt`, with the pair identity and `createdAt` frozen.
- `groups` accepts only the caller's own `memberNames` key on create, join acceptance and the
  self-name update; the map is capped at 50 and the other keys stay untouched. The emulator
  confirmed the nested-map `diff`; the subcollection fallback was not needed.
- Rules tests: 5 files / 56 tests, including forged-name denials, missing-profile nulls, the
  map cap and the TICKET-091 invitation gap.

## 3. UI

- New shared `DeletedAccountTag` (danger palette).
- The friend list, friend detail, group member list and balances show the preserved name plus
  the red «Cuenta eliminada» tag; the email is hidden for a deleted account.
- The preserved name reaches settlements, shared-expense rows/pickers, group activity,
  timeline, expenses, balances, debts and notification rows.
- Accepted presentation limits: timeline/activity rows show the name but not the red pill
  (`TimelineRow` has no badge slot); moderation dialogs and the 1:1 write-off confirmation
  keep the generic label because their hook contracts do not carry the name. Neither prints a
  uid.
- TICKET-091 guards and orphan payments keep working.

## 4. Legal (draft, not published)

- Privacy policy, account-deletion page and terms (ES/EN), `data-safety.md` and the in-app
  snapshot move to version 1.1 dated 09/12/2026: the email, public profile and discoverable
  identity are deleted; only the last display name is retained for the people who already saw
  it (friends and group members), under the «Cuenta eliminada» tag, and it is not used for
  searches or new interactions.
- Version 1.0 remains the published text. Version 1.1 must pass counsel review before it is
  published or declared in TICKET-090; the ticket is not closed until then.

## 5. Verification

- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (552 suites / 3889 tests),
  `npm run check:copy` (423 TSX), `npm run test:rules` (56/56) and the compiled rules dry-run.
- Reviewer leaned `approve with nits`: the major (the accepting side could write the other
  member's name in the create) and the data minors (sync source, dead activity permission)
  were fixed; the UI string-comparison nits and the notification preserved name were fixed.
  No blocker was found in the reviewed scope.

## 6. Pending

- Counsel review of the version 1.1 texts; do not publish or submit before it.
- Deploy the rules (`npm run firebase-deploy:rules`) and validate the two-account flow in
  TICKET-090.
- Presentation follow-ups: red pill in the timeline/activity rows and the preserved name in
  the moderation/write-off dialogs.
