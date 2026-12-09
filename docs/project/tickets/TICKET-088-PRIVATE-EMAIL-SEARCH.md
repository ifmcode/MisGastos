# TICKET-088 - Private Email Search Without Bulk Profile Listing

**Type:** Security / Privacy
**Priority:** High
**Status:** ⏳ Pending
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

- [ ] Add `emailIndex/{normalizedEmail}` with `uid`, `createdAt` and `updatedAt`; the
      normalized email is the document id and is never returned to the client beyond the
      lookup
- [ ] Write or refresh the index whenever `publicProfiles/{uid}` is created or updated,
      in the same flow that syncs the profile
- [ ] Delete the index document during account deletion
- [ ] Do not store the email twice in the search result returned to the UI; the profile
      read stays the source of the display name

### Rules

- [ ] `emailIndex`: allow `get` to a signed-in user, deny `list`, allow create/update only
      when the document id equals the caller's normalized token email and `uid` is the
      caller, allow delete only to the owner
- [ ] `publicProfiles`: remove `list` for everyone; keep `get` to signed-in users and keep
      the owner-only create/update/delete
- [ ] Add rules tests for the allowed get, the denied list, the email/uid mismatch and the
      owner delete

### Search flow

- [ ] `findPublicProfileByEmailOperation` reads `emailIndex/{email}` and then
      `publicProfiles/{uid}` instead of querying `publicProfiles` by email
- [ ] A missing index or a missing profile returns the same "not found" result; never leak
      which part is missing
- [ ] Keep the current validation, relation tracking and request flow unchanged
- [ ] If the index is missing for an existing profile, refresh it on the next profile sync;
      no production backfill is required before release

### Scope

- [ ] No visible copy change in the friends screens
- [ ] No Cloud Function and no new dependency
- [ ] Update the privacy policy only if the wording about listing profiles needs it; keep
      the exact-email search description
- [ ] Leave the friend code and the email visibility preference to TICKET-089

## Acceptance Criteria

- [ ] A signed-in user can find another account by exact email and send a request as today
- [ ] A signed-in user cannot list `publicProfiles` or `emailIndex`
- [ ] A user cannot create or update an index document for an email that is not their own
- [ ] Deleting an account removes its index document and its public profile
- [ ] The rules tests cover the allowed and denied paths
- [ ] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass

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
