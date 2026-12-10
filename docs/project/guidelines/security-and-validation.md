# Guidelines: Security, Validation and Best Practices

## 1. Security
- **Env vars**: Use `EXPO_PUBLIC_*` only when necessary. Never commit `.env`
- **Firebase**: Strict Firestore rules per user/group in `firestore.rules` (deploy pending)
- **Auth**: Verify authenticated user before sensitive operations
- **Data**: Don't log sensitive info (tokens, passwords)
- **Errors**: Show user-friendly messages, log details in dev
- **Permissions**: Verify ownership/membership before CRUD

## 2. Validation
- **Client**: Validate forms (required, format, amount > 0)
- **Business**: Validate in services (sufficient balance, permissions)
- **Types**: Leverage TypeScript
- **Amounts**: Be careful with decimals. Consider working in cents (integers) or strict validation
- **Dates**: Valid, not in future if inappropriate

### Amount Rules
- > 0 for expenses/incomes as appropriate
- Transfers between own wallets allowed with validations
- Don't allow unexpected negative amounts

## 3. Input Validation Pattern
```typescript
function validateAmount(amount: number): {ok: boolean, error?: string} {
  if (isNaN(amount)) return {ok:false, error:'Invalid amount'}
  if (amount <= 0) return {ok:false, error:'Must be greater than 0'}
  return {ok:true}
}
```

## 4. Firestore Security (Implemented)
- Rules live in `firestore.rules` at the repository root.
- `users/{uid}` documents are only readable/writable by their owner (the current auth flow stores the uid in a field).
- The root `wallets/{walletId}` collection is owner-only; reads/deletes require `resource.data.ownerId == uid`, creates require `request.resource.data.ownerId == uid`, and updates cannot change `ownerId`.
- `publicProfiles/{uid}` is a minimal projection (display name + normalized email) readable by any **signed-in** user through `get` only (there is **no `list`**, so the collection cannot be enumerated) and writable only by its owner, with a field allow-list, an immutable `uid`, a stored email equal to the caller's token email (`isOwnTokenEmail`). The owner may delete it only as part of the TICKET-081 account purge (path id and stored `uid` must both be the caller), and deleting an absent document is a no-op so a retried purge cannot fail.
- `emailIndex/{normalizedEmail}` (TICKET-088) holds only `uid`, `createdAt` and `updatedAt`; the document id is the normalized email and is never returned to the client. `get` is allowed to signed-in users and `list` is denied. Create/update require the document id to be the caller's normalized token email and `uid` to be the caller, with bounded fields and an immutable `createdAt`; delete is owner-only with a no-op when the document is absent. Accepted trade-off: an exact-email `get` is a narrow existence oracle for one address the caller already knows, which removes the bulk enumeration.
- `friendRequests/{id}` and `friendships/{id}` use the deterministic pair id `sortedUidA__sortedUidB` (`createFriendPairId`). Requests are participant-only and friendships member-only; a `get` on a missing pair resolves to not-found, so rules can be existence-only. Request updates only allow `pending → cancelled` (sender), `pending → rejected` (recipient) and `rejected|cancelled → pending` (re-send with swapped roles), with the pair and `createdAt` immutable; deletes only by the recipient while pending. A friendship is created by that same recipient in the transaction that deletes the request, and either member can delete it. TICKET-092 adds `requesterName`/`recipientName`/`updatedAt`: the create validates both names against the corresponding `publicProfiles` so the accepting side cannot invent the other member's name, and the update lets each member change only their own name field with the pair identity and `createdAt` frozen.
- `sharedExpenses/{expenseId}` documents are 1:1 records between two accepted friends: reads are participant-only (`uid in participantIds`), creates require the caller as `createdBy`, a sorted pair whose join is `pairId`, the caller inside the pair, bounded money and description fields, one of the four split modes, and `exists(friendships/{pairId})`. The create branch (TICKET-091) also requires `exists(publicProfiles/{counterparty})`, so no new debt can be opened with a deleted account; update and soft delete of the historical record do **not** require it, because history stays editable. `participantIds`, `pairId`, `createdBy` and `createdAt` are immutable, `deletedAt` only accepts `null` or an ISO string, a soft-deleted record cannot be edited back to life and `delete` is denied. Rules cannot sum list values, so the "shares add up to `amountCents`" invariant deliberately lives in `schemas/shared-expense.schema.ts`; rules only bound every stored share. No composite index is needed (a single `array-contains` query plus a client-side sort).
- `groups/{groupId}` and `groupInvitations/{groupId}__{inviteeId}` (TICKET-008) use an **owner-namespaced group id** (`${ownerId}__${autoId}`). Only the owner can create a group under their own prefix, and the invitation create requires that prefix (plus the friendship pair), so an invitation cannot be forged into someone else's group without reading the group and without spending more than one friendship read per invitation in a 19-invite batch. Group `list` is member-only; a pending invitee may `get` the group because the accept transaction needs it, and that rule re-checks the invitation's `groupId`. The owner edits name/description/defaultCurrency and removes one non-owner member; an invitee joins only through an **accepted deterministic invitation** verified with `getAfter`; `memberIds` is owner-first, unique and capped at 20; the normal UI never deletes a group, but its sole-member owner may hard-delete it in the TICKET-081 account purge. Invitations are participant-readable, friend-only and invitee-responded, with owner cancel/rename/reopen transitions; the invitee or the sole-member owner may delete them during the purge. A pending invitation reserves a seat through the service/UI capacity (`20 - members - pending`), but the rules only cap `memberIds`: rules cannot count pending rows, so a hand-crafted write could queue extra pending invitations and the late acceptance would fail with `GROUP_FULL` (accepted trade-off). The `group-invite` notification type is validated against the invitation, its owner and the pending status. TICKET-092 adds `memberNames: map<uid, string>` (cap 50): a member may write only their own key on create/join/self-name update, the rest of the document stays frozen, and the retained names are member-readable. No composite index (single `array-contains`/equality queries sorted client-side).
- `wallets`, `transactions`, `transfers` and `categories` carry an optimistic-concurrency `revision`: a create writes `0` (a legacy create may omit it), every update writes the stored value plus one (`isRevisionBump`), and a missing, malformed or negative stored value counts as `0` so the first update writes `1` and a damaged document stays recoverable. The normal UI never hard-deletes movements or transfers: `deletedAt` + `revision + 1` is the delete and linked movements are reverted and closed only by the shared/group operation that owns them. TICKET-081 adds an owner-only hard delete (`transactions` and `transfers`) used only by the account purge after every balance is settled; rules cannot prove that intent, so the client can technically hard-delete its own rows, which is accepted because no other user's data or balance is touched. `appliedMutations/{ownerId}__{clientMutationId}` is an owner-only marker (`ownerId`, `clientMutationId`, `entityType`, `entityId`, `revisionAfter`, `appliedAt`); a `get` on a missing marker resolves as not-found and it is never updated, but the owner may delete its own markers in the account purge. The sync executor writes it in the same transaction as the data change (TICKET-023 Phase 5).
- TICKET-081 account purge branches: the owner may hard-delete their own `transactions`, `transfers`, `notifications`, `deviceTokens` (by the known deterministic id; `list`/`get` stay denied), `appliedMutations` and `users` documents, and their `publicProfiles` projection. Either friend-request participant may delete the pair document during the purge. A group can be hard-deleted only when the caller is its owner and its only member; the same `isSoleMemberGroupOwner`/`isGroupPurgeOwner` check guards `groups`, `groupExpenses`, `groupSettlements`, `groupInvitations`, `groupJoinRequests`, `groupCodes` and the group `activity` subcollection. A user may also null their own `targetName` snapshot in group activity. Shared ledgers (`sharedExpenses`, `settlements`, `groupExpenses` and `groupSettlements` of groups with other members) are never deleted by a participant's purge, and `friendships` are retained so the other member keeps the history.
- Transactions, transfers, categories, `publicProfiles`, `emailIndex`, `friendRequests`, `friendships`, `sharedExpenses`, `groups`, `groupInvitations`, the `group-invite` notification type, `settlements`, `appliedMutations`, `notifications`, `deviceTokens` and the TICKET-081 purge branches share the same manual deployment command; the rules for the friends collections (`publicProfiles`, `emailIndex`, `friendRequests`, `friendships`), `sharedExpenses`, `groups`, `groupInvitations`, `settlements`, `notifications`, `deviceTokens`/`pushDeliveries`, the `revision`/`deletedAt`/`appliedMutations` contract of TICKET-023, the TICKET-081 purge branches, the TICKET-088 `emailIndex`, the TICKET-091 live-counterparty create and the TICKET-092 friendship/group name maps are **pending deployment**. The TICKET-091 additions (the `sharedExpenses` create check on a live `publicProfiles`, while the invitation rule deliberately stays unchanged) are also **pending deployment**.
- Deploy with `npm run firestore-update-rules` (login + deploy) or `npm run firebase-deploy:rules` when the session is already authenticated.
- `firestore.rules` is written in Firebase's CEL-derived rules language, **not** TypeScript: a `function` body is a single `return` with one expression, so no `if`/`else`, no second `return`, no local variables and no loops. Branch with `? :` or `&&`/`||`, and split small helpers instead of adding statements.
- Validate compilation with `npx firebase deploy --only firestore:rules --dry-run` before asking the user to deploy; it compiles the rules and publishes nothing. A syntax error can also surface as a misleading "Unexpected 'match'" on the next `match` block.
- Keep `firestore.indexes.json` updated when new composite indexes are needed.

## 5. Security Checklist
- [ ] No sensitive data in logs
- [ ] Client + business validation
- [ ] Auth/permission checks
- [x] Firestore rules considered (`firestore.rules`)
- [ ] No excessive console.logs in production
- [ ] Errors handled without exposing full stack to user
