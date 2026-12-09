# GDPR deletion design: orphan debts and successor choice (TICKET-087)

**Date:** 08/12/2026
**Tickets:** TICKET-087 (V1), TICKET-088 (V1), TICKET-089 (post-V1)
**Status:** design accepted and implemented (data, rules, UI and tests); legal texts updated
pending publication and device validation. This note is the implementation contract.
**Scope:** deletion without settled balances, group successor, orphan-debt closure and
private email search. This note is the implementation contract; the legal texts change
after the code.

## 1. Decisions

- A user can delete the account with pending 1:1 or group balances. Only online, no
  pending local changes and recent reauthentication remain as preconditions.
- An owned group with other members requires a successor chosen by the user before
  deleting; the owner is transferred and then leaves. A sole-member group is deleted.
- A debt whose counterparty was deleted stays visible as «Usuario eliminado» and the
  affected participant can close it with a **write-off**. Amounts are never redistributed
  or invented.
- Free-text descriptions and notes are retained and described as personal data, not as
  anonymous data.
- V1 keeps email search. `publicProfiles.list` is closed and an `emailIndex` resolves the
  exact email; the friend code and the visibility preference are TICKET-089.

## 2. Orphan 1:1 debt

**Document:** the existing `settlements/{settlementId}`. No new collection.

**Who writes it:** the remaining signed-in participant (`createdBy = viewer`), never the
deleted account. One side is the viewer; the other is the retained uid.

**Direction:** if the deleted user owed the viewer, `fromUserId = deletedUid`,
`toUserId = viewer`. If the viewer owed the deleted user, the direction is reversed. The
direction is derived from the pair net at write-off time, exactly like a normal
settlement; the UI does not let the user flip it.

**Amount:** the full outstanding balance of the selected currency, from
`getOutstandingDebtCents`; a write-off is not partial. `participantIds` and `pairId` keep
the sorted pair, so the ledger reverses the edge and the balance reaches zero.

**Link:** `receiverWalletId`, `receiverCategoryId` and `receiverTransactionId` are `null`.
No money moved, so no income is created and no wallet is touched.

**Marker:** add `writeOff: boolean` to `Settlement` (legacy documents map to `false`). A
write-off is `writeOff: true`; a normal settlement keeps it `false`. The note stays empty;
the UI renders the label from the flag, so no language is stored.

**Rules:** `hasSettlementFields` accepts `writeOff`. A create with `writeOff == true`
requires the empty receiver link, the caller as one party and the counterparty **without**
a `publicProfiles` document, so the marker cannot be used against a live account. The
retained friendship already allows the create; the marker branch makes the intent
explicit.

## 3. Orphan group debt

**Document:** the existing `groupSettlements/{settlementId}`.

**Who writes it:** a current member of the group who is one side of the pair. The deleted
user is the other side and is no longer in `memberIds`. The deleted account never writes.

**Direction and amount:** same rule as 1:1, using `loadGroupPairDebt` and
`assertAmountWithinPairDebt` over the stored group ledger. The full outstanding balance of
the currency; no partial write-off.

**Link:** all three receiver fields are `null`; no income and no wallet.

**Marker:** `writeOff: true` in `GroupSettlement`, legacy maps to `false`.

**Rules:** `hasGroupSettlementFields` accepts `writeOff`. Add
`isGroupSettlementWriteOffTarget`: the caller is a current member, the caller is one side,
the other side is not in `memberIds` **and has no `publicProfiles` document**, both sides
are in `participantIds`, and the link is empty. The create accepts
`isGroupSettlementCreateTarget(...) || isGroupSettlementWriteOffTarget(...)`. The normal
create keeps requiring both active members, so a live member cannot be written off.

**Service:** `assertPairMembers` must not reject the write-off path. Add a
`writeOff` input to the create use case (or a dedicated `writeOffGroupDebt` use case) that
asserts the caller is an active member, the counterparty is not an active member, the
counterparty has no public profile (`IGroupSettlementProfilePort`, wired in the factory
with the same cached/remote friends repository as the 1:1 settlement), and the pair is in
the ledger. The membership check stays separate from the profile check. The debt loader
keeps the bound.

## 4. Retained identity

| Field | After deletion |
| --- | --- |
| Auth user, `users`, `publicProfiles` | Deleted |
| `friendships` / `friendRequests` | Retained as the pseudonymous pair; no profile resolves |
| `sharedExpenses.participantIds`, `payerId` | Retained; uid is a ledger key |
| `settlements.fromUserId` / `toUserId`, `participantIds` | Retained; uid is a ledger key |
| `groups.memberIds`, `ownerId` | The uid is removed; ownership transferred first |
| `groupExpenses.participantIds`, `payerId` | Retained; uid is a ledger key |
| `groupSettlements.fromUserId` / `toUserId` | Retained; uid is a ledger key |
| `groupActivity.actorId` / `targetUserId` | Retained as uid; `targetName` set to `null` |
| Descriptions, notes, free text | Retained; may identify the user, treated as personal data |
| Push token, notifications, applied mutations, wallets, movements, categories | Deleted |
| Local SQLite/AsyncStorage | Purged |

The uid is a pseudonymous key, not an anonymous record. The legal texts must say so and
must not claim full anonymisation. No profile lookup is possible after deletion.

## 5. Successor flow

1. The deletion screen loads the owned groups with more than one member.
2. For each group the user picks one active member (no preselect, no self).
3. The delete button stays disabled until every group has a successor.
4. Before the purge, the service re-reads each group and validates the chosen member.
   A group changed or a member gone returns a stable error and the screen reloads.
5. The purge transfers ownership (`transferGroupOwnershipRecord`), then leaves with
   `targetName: null` and the balance guard skipped for deletion.
6. A group where the user is the only member is deleted, as today.
7. The `groups` stage no longer throws `OWNED_GROUP`; it requires a valid successor for
   every owned shared group.

The transfer writes an `owner-transferred` activity with `previousOwnerId` and
`newOwnerId`; `actorId` remains the deleted uid. It is pseudonymous and resolves to the
fallback label. The leave writes `member-left` with `targetName: null`.

## 6. Code changes

**Data and services**
- `features/account-deletion/types`: `AccountDeletionSuccessors` (`groupId -> uid`).
- `services/account-deletion.service.ts`: `deleteAccount({ credentials, successors })`;
  remove `assertAccountDeletionSettled`; validate successors; pass them to the purge.
- `services/account-deletion.purge.ts`: replace the `OWNED_GROUP` re-check with
  successor validation; transfer then leave; skip the balance guard.
- `services/account-deletion.status.ts`: stop reading friends and group balances; the
  status only needs identity and pending changes (or disappears).
- `features/groups/services/group-membership-write.ts`: `leaveGroupForDeletion` skips
  `assertGroupMemberSettled`; keep the owner check.
- `features/groups/services/groups.service.ts`: expose the deletion leave with the new
  option; no change to `transferOwnership`.
- `features/settlements`: add `writeOff` to type, mapper, schema, DTO and create; add
  `writeOffSettlement`.
- `features/group-expenses/services/group-settlement-*.ts`: add `writeOff`, relax
  `assertPairMembers` only for the write-off path, add `writeOffGroupSettlement`.
- `features/friends` / `features/groups` read models: no change; the missing profile
  fallback already renders «Usuario eliminado».

**Rules**
- `settlements` and `groupSettlements`: accept `writeOff`, add the write-off create
  branches, keep `writeOff` immutable on update.
- No balance check in rules; the service owns the bound.
- `publicProfiles` / `emailIndex` changes belong to TICKET-088.

**UI**
- `features/account-deletion`: remove the blocker list, settle links and ready gate.
  Add the owned-group successor section, a short "what is deleted / what is retained"
  explanation and the existing reauth/confirmation/success flow.
- Friend detail: when the profile is missing and a balance exists, offer
  **Cerrar saldo** (write-off) instead of the normal settle action.
- Group debt row/list: a missing counterparty renders «Usuario eliminado» and offers
  **Cerrar saldo** for the affected member.
- Copy in `features/account-deletion/locales`, `friends/locales` and
  `group-expenses/locales` (ES/EN), including the write-off label and the successor step.
- A write-off settlement is read-only in the normal edit flow; it can be soft-deleted
  only through the existing settlement rules if needed.

**Tests**
- Blocker/status tests removed or rewritten; service preconditions; purge with successor;
  leave with a non-zero balance; write-off 1:1 both directions; write-off group both
  directions; rules tests for the write-off create and the live-member denial; revision
  and idempotency.

## 7. Edge cases

- The user owes money and deletes: the creditor sees the debt, can write it off; the
  deleted user cannot be paid in-app.
- The deleted user was the creditor: the debtor can write off their own debt.
- A group with simplified debts: the write-off uses the stored ledger, not the simplified
  suggestion; the remaining balances are recalculated by the pure fold. `GroupBalances`
  always exposes `directDebts` (the stored pair view) next to the toggle-selected `debts`,
  so the UI and the write-off step never pay for a second ledger read.
- A settlement with a linked income: the purge already unlinks the receiver fields before
  deleting the income; the write-off never links.
- A successor removed between selection and deletion: stable error, reload, no partial
  purge.
- Retry after a partial purge: every stage stays idempotent; a transfer that already
  happened is skipped because the group is no longer owned.
- Offline or pending changes: still blocked, with the existing codes.
- Double deletion: Auth deletion is the final step; a second call fails with
  `SIGN_IN_REQUIRED`.
- A group with no other members: deleted with the account.
- Free text may still identify the user: disclosed, never called anonymous.

## 8. Legal texts to update after the code

- `account-deletion.es/en.html`: delete the settled-balance and ownership conditions; add
  the successor choice, the retained ledger, the write-off and the free-text warning.
- `privacy-policy.es/en.html`: retention section as pseudonymised personal data; email
  search wording unchanged in V1.
- `terms.es/en.html`: remove the settled-balance condition; keep the obligations between
  participants.
- `data-safety.md`: deletion available without settling; partial retention explained.
- Regenerate the snapshot and republish before TICKET-083 closes.

## 9. TICKET-088 email index

- `emailIndex/{normalizedEmail}`: `{ uid, createdAt, updatedAt }`; document id is the
  normalized email, never returned.
- Written in `ensurePublicProfileOperation` in the same flow; deleted in
  `deletePublicProfileOperation`.
- Rules: `get` for signed-in users, no `list`, create/update only when the id equals the
  caller's normalized token email and `uid` is the caller, delete by the owner.
- `findPublicProfileByEmailOperation` reads the index and then the profile; a missing
  index or profile returns not found.
- Existing profiles self-heal on the next sync; no production users yet.

## 10. Implementation status (08/12/2026)

- Data: deletion without blockers, successor validation and transfer, purge leave with
  `skipBalanceGuard`, `writeOff` in 1:1 and group settlements, `directDebts` in the balance
  engine, SQLite migration 005.
- UI: successor picker in the deletion screen; **Cerrar saldo** per currency in the friend
  detail and per direct orphan pair in the group debt step; write-off rows are read-only.
- Rules: both write-off branches, `writeOff` immutable, counterparty without
  `publicProfiles`, group counterparty outside `memberIds`.
- Reviewer fixes: B1 (simplified debts could hide or misroute the group write-off) fixed
  with `directDebts` and a separate orphan section; M1 (live former member) fixed with the
  profile check in the service and the rules.
- Verification: tsc, lint, 551 suites / 3825 unit tests, 15/15 rules tests on the
  emulator, `check:copy` (421 TSX) and rules dry-run.
- Open: deploy the rules, validate on device, publish the updated legal texts and the
  snapshot, and keep TICKET-083 open for counsel and Play.

## 11. Open items

None blocking TICKET-087. The write-off marker is accepted (`writeOff: true`). The
successor selection is required, with no silent fallback. TICKET-089 keeps the friend code
and the email visibility preference out of V1.
