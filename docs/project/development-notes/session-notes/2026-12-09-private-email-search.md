# Private email search: `emailIndex` without bulk profile listing (TICKET-088)

**Date:** 09/12/2026
**Ticket:** TICKET-088 - Private Email Search Without Bulk Profile Listing
**Status:** implemented and verified; rules pending deployment, two-account validation in TICKET-090
**Related:** `docs/project/tickets/[DONE] TICKET-088-PRIVATE-EMAIL-SEARCH.md`,
[`2026-12-08-gdpr-deletion-design.md`](2026-12-08-gdpr-deletion-design.md) (section 9).

## 1. Context

`publicProfiles` allowed `get, list: if isSignedIn()` and stored the normalized email, so any
signed-in user could list the whole collection and read every address. The only supported use
case is an exact search by the email the user already knows, which a collection listing
exposes far beyond need. The bulk enumeration is what had to go; the search itself stays.

## 2. Model

`emailIndex/{normalizedEmail}` holds only `uid`, `createdAt` and `updatedAt`. The document id
is the normalized email and is never returned to the client beyond the lookup. The profile
read (`publicProfiles/{uid}`) remains the source of the displayed name and email.

## 3. Sync

`ensurePublicProfileOperation`
(`features/friends/repositories/friends-profile.operations.ts`) writes the profile and then
refreshes the index with the same timestamp (the update keeps `createdAt`). If the index write
fails the whole publish rejects and `useFriendsProfileSync`
(`features/friends/hooks/use-friends-profile-sync.ts`) retries. An index missing for an
existing profile is regenerated on the next profile sync; there is no backfill.

## 4. Search

`findPublicProfileByEmailOperation` normalizes the email, resolves the index and then reads
the profile. A missing index, a malformed `uid`, a missing profile and a residual index whose
profile no longer carries that email all return the same `null`. The `profile.email === email`
guard keeps a stale index from resolving an address the account no longer uses.

## 5. Rules

- `emailIndex`: `get` for signed-in users and `list` denied. Create/update only when the
  document id equals the caller's normalized token email and `uid` is the caller, with bounded
  fields and an immutable `createdAt`. Delete only to the owner, with an idempotent no-op when
  the document does not exist.
- `publicProfiles`: lost `list`, keeps the signed-in `get` and the owner create/update/delete,
  also with a no-op when the document is absent.
- Accepted trade-off: the exact-email `get` is a narrow existence oracle for one address the
  caller already knows. What disappears is the bulk enumeration.

## 6. Review finding

Deleting an absent document evaluated `resource.data` with `resource == null` and returned
`permission-denied`, which would have broken the idempotent retry of the purge. Both `delete`
rules therefore use `resource == null || resource.data.uid == request.auth.uid`.

## 7. Account purge

`deleteEmailIndex(uid, email)`
(`features/account-deletion/repositories/account-deletion.personal.operations.ts`) reads the
index, skips an absent document or one owned by another uid and deletes its own.
`purgeAccountData` (`features/account-deletion/services/account-deletion.purge.ts`) calls it
after `deletePublicProfile` with the identity email and skips the step when the email is null.

## 8. Rejected alternatives

- A Cloud Function for the lookup.
- Keeping `where("email", "==")` with `list` on `publicProfiles`.
- A production backfill of the index.
- A `writeBatch` for profile plus index: the window and the retry are accepted instead.

## 9. Known limitation

If the email changes outside the app (there is no email-change flow), the index of the previous
address is not removed by the purge. The `profile.email === email` guard keeps it from
resolving, and a future email-change flow (or TICKET-089) must clean it up.

## 10. Legal

The privacy policy and the legal texts do not change: they described an exact search by email
and never a profile listing.

## 11. Verification

- `npx tsc --noEmit`, `npx expo lint`, `npx jest` (551 suites / 3840 tests),
  `npm run check:copy` (421 TSX).
- Rules: 3 files / 33 tests (`npm run test:rules`).
- `npm run test:coverage`: global 96.79 / 90.57 / 97.80 / 97.80, with the four touched files at
  100 %.
- Rules dry-run compiled with `npx firebase deploy --only firestore:rules --dry-run`.

## 12. Pending

- Deploy the rules with `npm run firebase-deploy:rules`.
- Manually validate on two accounts inside TICKET-090 (search plus request, and deletion with
  both documents removed).
