# Deleted accounts: preserved display name and safe shared history (TICKET-091/092)

**Date:** 09/12/2026
**Tickets:** TICKET-091 (guards and orphan payments), TICKET-092 (preserved name and legal texts)
**Status:** design proposed; TICKET-092 needs counsel review before the legal texts are published
**Related:** TICKET-081, TICKET-087, TICKET-088, TICKET-089

## 1. Context

TICKET-087 deletes the account, the public profile and the email, keeps the shared ledger
with a pseudonymous uid and replaces the identity with «Usuario eliminado». The surviving
participant keeps the friendship, so the app still allows new shared records, and the
display helpers fall back to the raw uid when the profile is missing. The product decision
is to keep the **last known display name** visible to the people who already saw it (the
1:1 friend and the group members), with a red «Cuenta eliminada» tag, while the email and
the public profile stay deleted. Never render a uid.

TICKET-091 covers the safe labels, the creation blocks and the orphan payments without
storing new data. TICKET-092 adds the name snapshots and the legal update. Both run before
TICKET-074 and TICKET-090.

## 2. Decisions

### 2.1 Friendship name snapshot (TICKET-092)

Add two optional fields to `friendships/{pairId}`:

```text
requesterName: string | null   // display name only, never the email
recipientName: string | null
updatedAt: string              // stamped by the name update
```

- **Create (accept transaction):** the recipient reads both `publicProfiles` documents
  inside the existing `runTransaction` (two extra gets, inside the 10-document budget) and
  writes the two names. A missing profile writes `null`.
- **Refresh:** `FriendsService.ensurePublicProfile` also calls a best-effort
  `syncFriendshipNames(uid, displayName)` after publishing the profile. It lists the
  caller's friendships (`memberIds array-contains uid`), writes only the caller's own field
  when it differs, and stamps `updatedAt`. A failure is ignored and does not fail the
  profile publish; the next app start retries with server data only (`getDocsFromServer`). This backfills existing friendships because
  there are no production users.
- **Rules:** `friendships` stops being fully immutable. A member may update only their own
  name field plus `updatedAt`; `memberIds`, `requesterId`, `recipientId` and `createdAt`
  stay frozen. Legacy documents have no name keys, so the rule reads them with
  `get('requesterName', null)`.

```text
allow update: if isFriendMember(resource.data)
  && isFriendMember(request.resource.data)
  && request.resource.data.memberIds == resource.data.memberIds
  && request.resource.data.requesterId == resource.data.requesterId
  && request.resource.data.recipientId == resource.data.recipientId
  && request.resource.data.createdAt == resource.data.createdAt
  && request.resource.data.updatedAt is string
  && request.resource.data.diff(resource.data).affectedKeys()
       .hasOnly(['requesterName', 'recipientName', 'updatedAt'])
  && (
       (request.auth.uid == resource.data.requesterId
         && request.resource.data.get('recipientName', null)
              == resource.data.get('recipientName', null))
       || (request.auth.uid == resource.data.recipientId
         && request.resource.data.get('requesterName', null)
              == resource.data.get('requesterName', null))
     )
  && isDisplayNameValue(request.resource.data.get('requesterName', null))
  && isDisplayNameValue(request.resource.data.get('recipientName', null));
```

### 2.2 Group name snapshot (TICKET-092)

Add a map to `groups/{groupId}`:

```text
memberNames: map<uid, string>   // display name only; retained after leave or deletion
```

- **Writes:** the owner writes their name on create; a member writes theirs on accept/join;
  the profile sync writes the caller's own key in every group they belong to (query by
  `memberIds array-contains uid`), only when it differs. The map keeps former members so
  the timeline rows and the activity can still resolve a name.
- **Cap:** `memberNames.size() <= 50` in the rules. The group caps at 20 active members;
  50 leaves room for churn. Pruning entries not referenced by the ledger is a post-V1
  optimisation.
- **Rules:** a member may update only their own key and `updatedAt`, with the rest of the
  document unchanged. The owner metadata/membership branches keep their current
  `affectedKeys` allow-lists and never touch the map.

```text
allow update: if isGroupMember(resource.data)
  && isGroupMember(request.resource.data)
  && request.resource.data.ownerId == resource.data.ownerId
  && request.resource.data.memberIds == resource.data.memberIds
  && request.resource.data.createdAt == resource.data.createdAt
  && request.resource.data.get('createdBy', null)
       == resource.data.get('createdBy', null)
  && request.resource.data.updatedAt is string
  && request.resource.data.get('memberNames', {}).diff(
       resource.data.get('memberNames', {})
     ).affectedKeys().hasOnly([request.auth.uid])
  && request.resource.data.get('memberNames', {})[request.auth.uid]
       is string
  && request.resource.data.get('memberNames', {}).size() <= 50;
```

The emulator must prove that a nested-map `diff` works in this rules version. If it does
not, fall back to `groups/{groupId}/memberNames/{uid}`: group members read, only the
document whose id is the caller may be created/updated. The rest of the design does not
change; the client reads one extra collection per group.

- **Group activity:** stop nulling `groupActivity.targetName` during the purge. The rows
  already carry the last known name; legacy rows already nulled stay null and can be
  resolved from `memberNames[targetUserId]` when it exists. The group timeline rows
  (expenses and settlements, which only store uids) resolve the name from `memberNames`
  after the profile is missing.

### 2.3 Deleted state and labels (TICKET-091, consumed by TICKET-092)

- `isMissingFriendProfile` stays the source of truth for «the public profile is gone». The
  friend overview adds `Friend.deleted`; the group member/timeline resolvers add the same
  flag. The preserved name never hides the deleted state.
- The label helper returns, in order: the live profile display name, the preserved
  snapshot name, or the translated «Cuenta eliminada». It **never** returns the uid. The
  uid stays as a sort tie-breaker and a route key, never as a label, accessibility value or
  notification.
- Audit every consumer of `getFriendDisplayName` and the group resolvers: removal dialog,
  settlement create/detail, friend and group pickers, invitations and requests, moderation
  dialogs and the notification banner.
- `Friend.email` is shown only when the public profile exists. A deleted account has no
  email: the preserved-name UI shows the name plus the red tag, never the cached email.

### 2.4 New-record blocks (TICKET-091)

- **Shared expenses:** the create path throws `FRIEND_DELETED` when the counterparty has no
  `publicProfiles`; the rule adds `exists(publicProfiles/{otherUid})` to the create branch.
  One read fits the budget. Updates and soft deletes of existing rows stay allowed because
  they are history, not new debt; the ticket records that decision.
- **Group invitations:** the service and the picker exclude deleted accounts. The rule is
  **not** changed: a 19-invite batch already spends one friendship read per create, and a
  per-invitation profile read would exceed the 10/20-document budget. A hand-crafted
  invitation to a deleted account can still be written; it reserves a seat but nobody can
  accept it. The gap is accepted and documented.
- **Friend requests and email search:** already impossible because the profile and the
  index are gone.

### 2.5 Orphan payments (TICKET-091)

- The orphan-debt section offers **Registrar pago** in both directions next to
  **Cerrar saldo**, reusing the settlement form/service and its debt bound. The creditor
  keeps the optional income-wallet link.
- The settlement create skips the notification when the counterparty profile is missing;
  there is no recipient to notify and the push token is gone. No new rule is required: the
  settlement rules already authorize both participants.
- «Registrar pago» records a real payment; «Cerrar saldo» records the write-off with no
  money. Neither action hides the other.

### 2.6 Local cache and migrations (TICKET-092)

- Schema v5 → v6: `friendships` gains `requesterName` and `recipientName`; `groups` gains
  a `memberNames` TEXT column with the JSON map. Update the local mappers, the schema
  contract test and the social pull.
- The offline cache keeps the name snapshot, so the deleted friend renders offline. The
  cached `publicProfiles` row may still hold the old email until the next online refresh or
  the logout purge; the preserved-name UI never reads that email. This residual local copy
  is documented and covered by the existing owner purge.
- No `firestore.indexes.json` change: the new reads use existing equality/list queries.

## 3. Rejected alternatives

- **Global tombstone profile:** keep `publicProfiles/{uid}` with the name. Any signed-in
  user who knows the uid could read it, it broadens retention and it breaks the “profile
  missing means deleted” signal used by TICKET-087. Rejected.
- **Store the email too:** not needed for identification and more sensitive. Rejected;
  only the display name is kept.
- **Local-only name cache:** lost on logout (the app purges local data) and on reinstall.
  Rejected as inconsistent.
- **Snapshot only in each ledger row:** touches every expense/settlement shape and does
  not cover the friend list. Rejected.
- **Per-invitation profile read in the rules:** breaks the 19-invite batch budget. Rejected;
  the service/UI enforce it.

## 4. Legal impact (TICKET-092)

The published texts promise that the display name is deleted and the identity replaced
with «Usuario eliminado». They must say instead:

- The visible display name is retained in the shared history visible to the people who
  already saw it (the 1:1 friend and the group members), labelled «Cuenta eliminada».
- The email, the public profile, the discoverable identity and the search index are
  deleted; the retained name is not discoverable by search.
- The retention is limited to the shared history and is kept for the other participants;
  the legal basis is the shared record / legitimate interest, to be confirmed by counsel.
- Update `docs/legal/privacy-policy.{es,en}.html`, `account-deletion.{es,en}.html`,
  `terms.{es,en}.html`, the Data safety answers, the in-app snapshot and the TICKET-090
  declarations. **Counsel review is mandatory before publishing.** Version 1.1 is drafted
  on 09/12/2026; version 1.0 remains the published text until that review and the
  corresponding deploy.

## 4.1 Presentation limits accepted in the first slice

- Timeline and activity rows resolve the preserved name but do not render the red pill
  yet: `TimelineRow` has no badge slot. The pill appears in the friend list/detail, group
  members and balances.
- Group moderation dialogs and the 1:1 write-off confirmation still show the generic
  deleted label because their hook contracts do not carry the preserved name.
- The `activity` rule keeps the self-clear of `targetName` as a manual privacy control; the
  purge no longer uses it. `leaveGroupForDeletion` still writes `targetName: null` on the
  `member-left` event; the group `memberNames` map supplies the name for the history.

## 5. Test plan

- Unit: label helper (live, preserved, missing), deleted friend overview, group resolver,
  `FRIEND_DELETED` block, settlement both directions with a deleted counterparty, no
  notification for the deleted uid, profile-sync name writes only when changed.
- Rules: friendship own-name update allowed / other name update denied / identity frozen;
  group own-name key allowed / other key denied / map cap; shared-expense create denied with
  a missing profile and allowed with a live one; settlement create allowed with a deleted
  counterparty; invitation path as decided.
- Verification: `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy`,
  `npm run test:rules`, rules dry-run. Manual two-account validation before TICKET-090.

## 6. Risks and open questions

- The nested-map `diff` in the group rule must be proven in the emulator; the subcollection
  fallback is ready.
- The `memberNames` cap under long-lived groups with churn; 50 is the V1 bound.
- The offline cached email residual until the next refresh or logout purge.
- The retained name after erasure is a product/legal decision; counsel must accept the
  wording and the Data safety answer.
- Editing an existing shared expense after the counterparty is deleted is allowed as
  history; if the product later treats edits as new debt, it needs its own guard.

## 7. Ticket split

- **TICKET-091:** labels without uid, `FRIEND_DELETED` for shared expenses, group-invitation
  exclusions in service/UI, orphan payments in both directions, tests. No schema, no legal
  change.
- **TICKET-092:** friendship and group name snapshots, rules, local migration 006, the red
  tag, the legal texts and the counsel review. Depends on TICKET-091.
