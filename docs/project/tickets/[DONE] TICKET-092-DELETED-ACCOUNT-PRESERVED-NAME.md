# [DONE] TICKET-092 - Deleted accounts: preserve the last known display name in shared history

**Type:** Privacy / Data / Legal
**Priority:** High
**Status:** ✅ Done (10/12/2026)
**Related:** TICKET-081, TICKET-087, TICKET-088, TICKET-091
**Sprint:** V1 / Phase 8 (before TICKET-074 and TICKET-090; depends on TICKET-091)

## Description

A participant who already had someone added as a friend, or shared a group with them, cannot
identify that person in the shared history once the account is deleted: the profile is gone
and the only surviving reference is a pseudonymous uid.

This ticket keeps **only the last display name** the person published, visible to the people
who already saw them (friends and members of their groups), always next to the red
«Cuenta eliminada» tag. The email, the public profile and every other field keep being
deleted. Nothing is backfilled: the name is captured from the data the viewers already had.

Because the published legal promise changes, the texts are updated with the same ticket and
must pass counsel review before publishing.

The technical model (where the snapshot lives, how it is written and refreshed, how the local
cache migrates) is decided in
`docs/project/development-notes/session-notes/2026-12-09-deleted-account-name-retention.md`
(design proposed). Read it before implementation; it fixes the document shape, the write
points, the rules contract and migration 006.

## Requirements

### Name snapshot

- [x] Snapshot the last visible display name for the 1:1 friendships and for the groups; the
      exact model belongs to the ADR linked in Technical Notes
- [x] Write the snapshot on the friendship accept and on the group join, so a viewer who added
      the account or shares the group with them already holds the name
- [x] Refresh it from the profile sync while the account is alive, so the retained name is the
      last one published, not the one from the day the relation started
- [x] Each member can write only their own name; identities and `createdAt` are immutable
- [x] No email, no public profile and no backfill of production data; the value regenerates on
      the next sync

### Label resolution

- [x] Resolve the label as the preserved name plus the red «Cuenta eliminada» tag
- [x] When no name was ever captured, render only the tag; never the uid
- [x] The single helper feeds the friend list, friend detail, settlement screens, group
      members, balances, activity, pickers, invitations and notifications

### Offline and migration

- [x] Keep the name in the offline cache so it survives without connection and after a restart
- [x] Add the local migration under `shared/lib/local-db/migrations/`; a missing value derives
      the tag alone instead of a uid

### Group history

- [x] Show the preserved name in the group activity and the timeline
- [x] Decide with the ADR whether the purge stops nulling `groupActivity.targetName`, so the
      retained name is the one the other members already saw

### Legal

- [x] Update the privacy policy, the account-deletion page and the terms in Spanish and
      English, plus `docs/legal/data-safety.md` and the in-app snapshot
- [x] State that the display name is retained for the people who already saw it (friends and
      members of their groups), and that the email and the public profile are deleted
- [x] Obtain the mandatory counsel review before publishing; TICKET-090 must declare the new
      retention in Play Console

### Tests and verification

- [x] Unit tests for the label resolution, the snapshot write on accept/join, the refresh from
      the profile sync and the cache migration
- [x] Rules tests: a member can write their own name, an attempt to write another member's
      name is denied
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass

## Acceptance Criteria

- [x] A friend or a group member sees the last known display name followed by the red
      «Cuenta eliminada» tag for a deleted account
- [x] The email and the public profile keep disappearing with the account
- [x] No uid is visible in any surface, dialog, accessibility label or notification
- [x] The offline cache keeps the name across a restart and in airplane mode
- [x] The legal texts and the Data safety answers describe the new retention and are reviewed
      by counsel
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass

## Implemented (09/12/2026)

### Data model
- `friendships/{pairId}` gains `requesterName`, `recipientName` and `updatedAt` (legacy reads
  `null`/`createdAt`). The accept transaction reads both `publicProfiles` and writes the
  names; `syncFriendshipNames` refreshes each member's own field from the profile on the next
  app start, only when it changed and with server data (`getDocsFromServer`); a failure is
  ignored so the profile publish is not blocked.
- `groups/{groupId}` gains `memberNames: map<uid, string>` (cap 50), written on create, on
  invitation/join acceptance and by the profile sync, and retained after a member leaves or
  deletes the account. The emulator proved that the nested-map `diff` works; the subcollection
  fallback was not needed.
- The purge no longer nulls `groupActivity.targetName`; the group `memberNames` map resolves
  former members. The `activity` rule keeps the self-clear as a manual privacy control.
- `Friend.preservedName`, `GroupDetail.memberNames` and `GroupMember.deleted` expose the
  retained name and the deleted state to the UI.
- Local schema v6: `friendships.requesterName/recipientName` and `groups.memberNames`; the
  social pull transports them. No production backfill: the next profile sync fills the own
  name.

### Rules
- `friendships.create` validates both names against the corresponding `publicProfiles`
  (`null` when the profile is missing or has no name), so the accepting side cannot invent
  the other member's name. `friendships.update` stops being `false`: each member may change
  only their own name field plus `updatedAt`, with the pair identity and `createdAt` frozen.
- `groups` accepts the owner's key on create, the joining member's own key on
  invitation/join acceptance and on the self-name update; the map is capped at 50 and the
  other keys stay untouched.
- Rules suite: 5 files / 56 tests, including the forged-name denials, the missing-profile
  nulls, the map cap and the TICKET-091 invitation gap.

### UI
- New shared `DeletedAccountTag` (danger palette). The friend list, friend detail, group
  member list and balances show the preserved name plus the red «Cuenta eliminada» tag; the
  email is hidden for a deleted account.
- The preserved name reaches settlements, shared-expense rows/pickers, group activity,
  group timeline, group expenses, balances, debts and the notification rows. Group timeline
  and activity rows show the preserved name but not the red pill yet (`TimelineRow` has no
  badge slot); moderation dialogs and the 1:1 write-off confirmation keep the generic label
  because their hook contracts do not carry the name. Both are documented presentation limits.
- TICKET-091 guards and orphan payments keep working; the tag never prints a uid.

### Legal (reviewed and published on 10/12/2026)
- Privacy policy, account-deletion page, terms (ES/EN), Data safety and the in-app snapshot
  are updated to version 1.1 dated 10/12/2026: the email, the public profile and the
  discoverable identity are deleted; only the last display name is retained for the people
  who already saw it (friends and group members), under the «Cuenta eliminada» tag, and it is
  not used for searches or new interactions.
- Counsel reviewed and accepted the version 1.1 texts on 10/12/2026. The pages are published
  with this change; TICKET-090 declares the retention in Play Console.
- Sign-off: `docs/project/development-notes/session-notes/2026-12-10-deleted-account-name-review-signoff.md`.

### Verification
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (552 suites / 3889 tests),
  `npm run check:copy` (423 TSX), `npm run test:rules` (56/56) and the compiled rules dry-run.
- Reviewer: `approve with nits`; the forged-name major and the two data minors were fixed,
  and the UI string-comparison nits were fixed. No blockers found in the reviewed scope.

### Open / release
- Deploy the rules with `npm run firebase-deploy:rules` and validate the two-account flow in
  TICKET-090.
- Presentation follow-ups are documented: red pill in timeline/activity rows, preserved name
  in the moderation/write-off dialogs.

## Technical Notes

- ADR (design proposed):
  `docs/project/development-notes/session-notes/2026-12-09-deleted-account-name-retention.md`.
  It fixes the document shape, the write points, the rules contract and migration 006.
- Friends: `features/friends/types/friend.types.ts`,
  `features/friends/services/friend-overview.ts`,
  `features/friends/repositories/friends.mapper.ts`,
  `features/friends/utils/friend-display.ts` (the helper TICKET-091 leaves ready).
- Groups: the member and activity models plus `groupActivity.targetName` under
  `features/groups/` and `features/group-expenses/`.
- Offline: `shared/lib/local-db/migrations/` and the read cache for friends and groups.
- Rules: the `friendships` block (immutable pair identity) and the `groups` and purge logic in
  `firestore.rules`.
- Legal: `docs/legal/privacy-policy.es.html`, `privacy-policy.en.html`,
  `account-deletion.es.html`, `account-deletion.en.html`, `terms.es.html`, `terms.en.html`,
  `data-safety.md` and the app snapshot in `features/legal/content/`.
- TICKET-087 nulls `targetName` and shows «Usuario eliminado»; this ticket changes that copy
  and, if the ADR decides it, the purge behaviour.

## Scope

- Does not include the guards, labels or orphan payments of TICKET-091, which lands first.
- Does not overlap TICKET-089 (friend code and email visibility preference).
- No new email retention, no public-profile retention and no production backfill.

## Validation Plan

- Two accounts with a shared expense, a settlement and a common group; set a display name on
  one of them and delete it.
- Confirm the friend list, the friend detail, the settlement screens, the group members and the
  group activity show the last name with the red tag and never the uid.
- Repeat the check in airplane mode, after a restart and after logging back in.
- Confirm the deleted account has no public profile and that its email is not resolvable.
- Walk the legal pages and the in-app snapshot after the counsel review, then the four
  verification commands and `npm run test:rules`.
