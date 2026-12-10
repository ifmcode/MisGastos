# [DONE] TICKET-088 - Private Email Search Without Bulk Profile Listing

**Type:** Security / Privacy
**Priority:** High
**Status:** ✅ Done (09/12/2026)
**Related:** TICKET-083, TICKET-087
**Sprint:** V1 / Phase 8 (before the Play submission)

## Description

`publicProfiles` currently allows `get, list: if isSignedIn()` and stores the normalized
email. Any signed-in user can list the whole collection and read every email, which is
more exposure than the exact-match search the app and the privacy policy describe.

This ticket keeps the current UX (find a person by typing their email) but removes the
bulk listing. The exact email resolves a small `emailIndex` document that contains only
the uid; the profile is read afterwards. No Cloud Function is required and the screens do
not change. The friend-code search and the per-profile email visibility preference remain
post-V1 in TICKET-089.

## Requirements

### Data model

- [x] Add `emailIndex/{normalizedEmail}` with `uid`, `createdAt` and `updatedAt`; the
      normalized email is the document id and is never returned to the client beyond the
      lookup
- [x] Write or refresh the index whenever `publicProfiles/{uid}` is created or updated,
      in the same flow that syncs the profile
- [x] Delete the index document during account deletion
- [x] Do not store the email twice in the search result returned to the UI; the profile
      read stays the source of the display name

### Rules

- [x] `emailIndex`: allow `get` to a signed-in user, deny `list`, allow create/update only
      when the document id equals the caller's normalized token email and `uid` is the
      caller, allow delete only to the owner
- [x] `publicProfiles`: remove `list` for everyone; keep `get` to signed-in users and keep
      the owner-only create/update/delete
- [x] Add rules tests for the allowed get, the denied list, the email/uid mismatch and the
      owner delete

### Search flow

- [x] `findPublicProfileByEmailOperation` reads `emailIndex/{email}` and then
      `publicProfiles/{uid}` instead of querying `publicProfiles` by email
- [x] A missing index or a missing profile returns the same "not found" result; never leak
      which part is missing
- [x] Keep the current validation, relation tracking and request flow unchanged
- [x] If the index is missing for an existing profile, refresh it on the next profile sync;
      no production backfill is required before release

### Scope

- [x] No visible copy change in the friends screens
- [x] No Cloud Function and no new dependency
- [x] Update the privacy policy only if the wording about listing profiles needs it; keep
      the exact-email search description
- [x] Leave the friend code and the email visibility preference to TICKET-089

## Acceptance Criteria

- [x] A signed-in user can find another account by exact email and send a request as today
- [x] A signed-in user cannot list `publicProfiles` or `emailIndex`
- [x] A user cannot create or update an index document for an email that is not their own
- [x] Deleting an account removes its index document and its public profile
- [x] The rules tests cover the allowed and denied paths
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass

## Implemented (09/12/2026)

### Data model
- Added `emailIndex/{normalizedEmail}` with only `uid`, `createdAt` and `updatedAt`; the
  document id is the normalized email and is never returned to the client beyond the
  lookup. `ensurePublicProfileOperation`
  (`features/friends/repositories/friends-profile.operations.ts`) writes the profile and
  then refreshes the index with the same timestamp (the update keeps `createdAt`); if the
  index write fails the whole publish rejects and `useFriendsProfileSync` retries. An index
  missing for an existing profile is regenerated on the next profile sync; there is no
  backfill.

### Search flow
- `findPublicProfileByEmailOperation` normalizes the email, reads `emailIndex/{email}`,
  resolves `publicProfiles/{uid}` and returns the profile. A missing index, a malformed
  `uid`, a missing profile and a residual index whose profile no longer carries that email
  all return the same `null`. Validation, relation tracking and the request flow are
  unchanged.

### Rules
- `emailIndex`: `get` allowed to signed-in users, `list` denied. Create/update only when
  the document id matches the normalized email of the caller's token and `uid` is the
  caller (bounded fields, immutable `createdAt`); delete only to the owner, with an
  idempotent no-op when the document does not exist.
- `publicProfiles`: lost `list` for everyone, keeps the signed-in `get` and the owner
  create/update/delete (deleting an absent document is also a no-op so a retry cannot
  break the purge).

### Account deletion
- `deleteEmailIndex(uid, email)` reads the index, skips an absent document or one owned by
  another uid and deletes its own. `purgeAccountData` calls it after deleting the profile
  with the identity email and skips the step when the email is null. The step stays
  idempotent.

### Privacy
- The policy and the legal texts do not change: they described an exact-email search and
  never a profile listing. No new copy, no Cloud Function and no dependency.

### Tests
- New suite `test/rules/ticket-088.email-index.test.ts` with 18 cases (allowed get,
  anonymous get, `list` denied on both collections, own and foreign create/update/delete,
  email/uid mismatch, extra fields, immutable `createdAt`, `publicProfiles` create/update
  and idempotent deletes). Rules suite total: 3 files / 33 tests.
- Unit tests for the repository, the personal purge, the delegate, the fakes and the service
  order; an index write failure rejects `ensurePublicProfile`.

### Verification
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (551 suites / 3840 tests),
  `npm run check:copy` (421 TSX), `npm run test:rules` (33/33),
  `npm run test:coverage` (global 96.79 / 90.57 / 97.80 / 97.80; the four touched files at
  100 %) and the compiled rules dry-run.

### Open / deployment
- The rules are **not deployed**; the owner must run `npm run firebase-deploy:rules` before
  the submission.
- Manual validation on two accounts (search plus request, and deletion with both documents)
  stays in TICKET-090. Known limitation: if the email changes outside the app (there is no
  email-change flow), the index of the previous address is not removed by the purge; the
  `profile.email === email` cross-check keeps it from resolving, and TICKET-089 or a future
  email-change flow must clean it.

### Review
- Reviewer verdict `approve with nits`: the major (unverified profile) and the minors
  (foreign index blocking the purge, test gaps) were fixed. The non-atomic profile+index
  write (with retry) and the limitation above are accepted and documented.
- Session note: `docs/project/development-notes/session-notes/2026-12-09-private-email-search.md`.

## Technical Notes

- Current read: `features/friends/repositories/friends-profile.operations.ts`
  (`findPublicProfileByEmailOperation`, `where("email", "==", email)`).
- Current rules: `firestore.rules` around the `publicProfiles` match block.
- Profile sync: `features/friends/hooks/use-friends-profile-sync.ts` and
  `ensurePublicProfileOperation`.
- Account purge: `features/account-deletion/repositories/account-deletion.personal.operations.ts`.
- The repo is public but the app has no production users yet; a missing index self-heals on
  the next profile sync.

## Validation Plan

- Search by email on two accounts and confirm the result and the request flow.
- Try a direct `list` query against `publicProfiles` and `emailIndex` with the emulator and
  confirm permission denied.
- Delete an account and confirm both documents are gone.
- Run the rules tests and the four verification commands.
