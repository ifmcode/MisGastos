# Push notifications for background and closed app (TICKET-052)

> Date: 28/11/2026
> Status: Delivered — TICKET-052 is `✅ Done (28/11/2026)`; physical-device
> validation is still pending and is recorded as such in the ticket.
> Related: `roadmap.md` Phase 8, `tickets/[DONE] TICKET-052-FUTURE-PUSH-NOTIFICATIONS.md`,
> TICKET-047 (in-app inbox), TICKET-046 (settlement events),
> `docs/project/testing/test-guide.md` §13 and `project-memory.md`.

## Context

The in-app inbox (TICKET-047) is complete and is the single event source: a
`notifications` document carries `userId`, `type`, `payload` and `dedupeKey`, the
foreground banner is the only presentation while the app is open, and the client
resolves every visible string from `type` plus the payload.

What was missing is the case where the app is backgrounded or closed: the
recipient of a settlement or a friend request only learns about it when they
open the app. TICKET-052 adds OS-level delivery without creating a second event
model and without weakening the privacy stance of the payload.

## Decision

**`expo-notifications` + Expo Push Service, with a Cloud Function that fans out
one `notifications` create.**

- The client keeps registering tokens and never talks to the push service; the
  Expo token is obtained with `getExpoPushTokenAsync` and stored in Firestore.
- A Cloud Function (`onNotificationCreated`) reads the recipient's active tokens
  and makes **Expo-sized HTTP batches (up to 100 messages)** to Expo, which
  reaches APNs and FCM with the project credentials.
- Discarded alternative: FCM/APNs directly. It needs a server key or a service
  account plus per-platform credentials in the app and more code (two SDKs, two
  payload shapes, two error taxonomies), with no product benefit over Expo Push
  Service for this app.

The delivered client dependencies are `expo-notifications@~58.1.8` and
`expo-device@~58.0.5`, and the `"expo-notifications"` config plugin is in
`app.json`.

## Cost

- **Firebase Blaze is required** because Cloud Functions only run on the pay-as-
  you-go plan. The cost of this feature is the Functions invocations, their
  build/egress and the small `pushDeliveries` and `deviceTokens` documents. V1
  volume (one invocation per inbox event, `retry: true` bounded to 5 attempts)
  is far below the free Blaze quota.
- **Expo Push Service has no third-party cost** for this usage; it is included
  with the Expo account.
- **An EAS project is needed** because the client cannot obtain an Expo push
  token without a project id (`EXPO_PUBLIC_EAS_PROJECT_ID`).
- Native credentials (APNs key/certificate for iOS, FCM for Android) are
  configured in EAS, not in the repository.

## Architecture

```
client write ──► notifications/{notificationId}  (rules: owner reads only)
                          │  onDocumentCreated
                          ▼
              Cloud Function (Node 22, Admin SDK)
                 ├─ claim pushDeliveries/{notificationId}  (transaction)
                 ├─ deviceTokens where uid == recipient     (active only)
                 ├─ one Expo push per token (single batch)
                 └─ mark sent/failed, revoke DeviceNotRegistered tokens
```

- **Function:** `functions/src/index.ts` exports `onNotificationCreated`
  (`notifications/{notificationId}`, `retry: true`, region
  `process.env.FUNCTIONS_REGION || "europe-west1"`). It rejects malformed
  documents, discards the actor (`payload.friendUid === userId`) as a second
  guard on top of the rules, and delegates to
  `deliverNotificationPush` (`functions/src/push-delivery.ts`).
- **Exactly one delivery per notification:** `claimDelivery`
  (`functions/src/push-marker.ts`) claims `pushDeliveries/{notificationId}`
  inside a transaction. An already `sent` marker short-circuits, a `sending`
  marker blocks while its worker is alive (older than 10 minutes it is
  reclaimable), a `failed` marker retries up to `MAX_ATTEMPTS = 5`, and the
  Admin SDK is the only writer (clients are denied).
- **Recipient tokens:** one `where("uid", "==", userId)` query, no composite
  index, `revokedAt` filtered in memory by `selectActiveTokens`
  (`functions/src/push-message.ts`).
- **Delivery:** `sendExpoPushBatch` (`functions/src/expo-push.ts`) sends one
  message per token in one request, maps tickets back by order, treats a
  malformed body as "no tickets", chunks requests at 100 messages and counts the
  non-OK tickets as failed without retrying them forever. `DeviceNotRegistered` tickets revoke the token with
  `revokedAt` instead of deleting the document.
- **Region:** `FUNCTIONS_REGION` must be the region where the Firestore database
  lives, otherwise the Firestore trigger is not created.

## Payload and privacy

- The push `data` is built from a **whitelist** (`functions/src/push-payload.ts`):
  ids (`settlementId`, `expenseId`, `sharedExpenseId`, `friendUid`, `groupId`,
  `requestId`, `invitationId`), `amountCents`, `currency`, `isFull` and
  `canLinkWallet`. `groupName`, descriptions, notes and any nested object are
  dropped, so the lock screen never shows a person, a concept or a note.
- The **body** is composed by the function (`functions/src/push-copy.ts`) from
  `type` plus the formatted amount and currency, in the token's stored locale
  (`es`/`en`), e.g. «Se ha registrado una liquidación de 25,50 €.» A type
  without copy, or an amount-bearing type without a valid amount, falls back to
  a generic line instead of rendering `undefined`.
- The **in-app copy is unchanged**: the client keeps resolving rows and the
  banner from `type` plus payload through the `notifications` namespace.
- Known consequence: the body copy lives in the function bundle, so a wording
  change requires deploying the function; the client copy still needs no
  release.

## Token lifecycle

- **Collection:** `deviceTokens` with the owner-scoped id `{uid}__{token}`
  (`buildDeviceTokenId`, `features/notifications/utils/device-token.ts`) and the
  fields `uid`, `token`, `platform`, `locale`, `createdAt`, `lastSeenAt`,
  `revokedAt`.
- **Deliberate deviation from `deviceTokens/{token}`:** the id includes the
  `uid`. A device where a second account signs in would otherwise collide with
  the previous account's document, and since clients cannot read the collection
  they cannot safely overwrite a foreign token. The rules validate the id
  instead.
- **Registration:** only with a signed-in user, permission `granted`, a
  configured `EXPO_PUBLIC_EAS_PROJECT_ID`, a physical device and a native
  platform (never web), and only while the device is online (a first launch
  without network retries when connectivity returns). It runs on sign-in and on
  app start, and again through `addPushTokenListener` when the OS rotates the
  token. Errors are silent: the in-app inbox keeps working. A failed create
  (document exists, `permission-denied`) falls back to the update shape, which
  refreshes `lastSeenAt`/`locale` and clears `revokedAt`; a network/auth error
  propagates instead of being masked by the fallback.
- **Logout:** `AuthService.logout` revokes the token best-effort **before**
  `signOut`, while `request.auth` still exists, bounded to 3 s so a pending
  offline write cannot block the session. A failure never triggers the offline
  `restore`; the local token copy is kept so a later session of that account can
  retry the revoke, and the next registration overwrites it.

## Rules

`firestore.rules`:

- `deviceTokens`: `get`/`list` denied to every client. `create` only by the
  owner with the exact id shape and the full field set, and `revokedAt: null`.
  `update` only by the owner when the immutable fields (`uid`, `token`,
  `platform`, `createdAt`) do not change and only `lastSeenAt`, `revokedAt`
  (`null` or string) and `locale` are written. `delete` denied, so a rotated or
  revoked token stays as history for the sender.
- `pushDeliveries/{notificationId}`: all client reads and writes denied; only
  the Admin SDK touches it.

Both blocks are additive and compile with
`npx firebase deploy --only firestore:rules --dry-run`.

## Permissions and UX

- **Prompt:** explained and dismissible once, tracked with
  `misgastos.push.permissionPromptDismissed`
  (`features/notifications/lib/push-prompt-storage.ts`). After a denial the app
  does not ask again.
- **Settings row** (`settings-push-notifications.tsx`) reports
  `granted`/`denied`/`undetermined`/`unavailable` and opens the system settings,
  or asks for the permission when it was never requested. Without a project id,
  on a simulator or on web the state is `unavailable` with no error dialog.
- **Foreground:** `setNotificationHandler` returns
  `shouldShowBanner`/`shouldShowList`/`shouldPlaySound`/`shouldSetBadge: false`
  (`features/notifications/lib/push-runtime.ts`), so the TICKET-047 banner is the
  only presentation and one event is never shown twice.
- **Android:** channel `default` with maximum importance, default sound and
  vibration. **iOS:** permission with alert and sound, no badge.

## Navigation

- `usePushTapNavigation` listens with
  `addNotificationResponseReceivedListener` and reads
  `getLastNotificationResponseAsync` once for a cold start, after the auth state
  is known.
- The push carries the recipient `userId`; a tap whose id is not the signed-in
  account is sent to `/notifications` instead of deep-linking a detail of a
  stale shared-device session.
- Taps are deduplicated by `notificationId`, the in-app row is marked read so
  the banner does not repeat it, and the target is resolved by reusing
  `resolveNotificationTarget`/`buildNotificationTargetHref`: settlement detail,
  shared-expense detail, requests, friend detail and group destinations, with
  `/notifications` as the fallback for a malformed payload.
- The `friendUid` parameter keeps the friend detail as the parent of a nested
  detail without pushing history, as in TICKET-047.

## Deployment (reproducible)

1. The Firebase project must be on **Blaze** and have a Firestore database.
2. `EXPO_PUBLIC_EAS_PROJECT_ID` set in the client `.env` (it is inlined in the
   bundle, so restart Metro after changing it).
3. `FUNCTIONS_REGION` set to the Firestore location before deploying the
   functions (the project default is `europe-west1` for the `eur3` Firestore
   database; override it only if the database moves).
4. Rules: `npm run firebase-deploy:rules`.
5. Functions: `cd functions && npm ci` and `npm run build`, then
   `npm run firebase-deploy:functions` from the root (`firebase.json` runs the
   build again as a `predeploy` step).
6. Optional secrets/config, read from the Functions runtime environment:
   `EXPO_ACCESS_TOKEN` (sent as an `Authorization: Bearer` to Expo; without it
   Expo accepts unauthenticated sends) and `EXPO_PUSH_ENDPOINT` (only to point
   an integration run away from the real service).
7. Rebuild the native app (`npm run mobile:android` / `npm run mobile:ios`):
   `expo-notifications` is a native module and the plugin was added.
8. Configure the APNs and FCM credentials in EAS so Expo Push Service can reach
   both platforms.

Nothing was deployed and no commit was made in this session.

## Rollback

1. Delete the `onNotificationCreated` function (or deploy without it) so no new
   push is sent.
2. Remove the `expo-notifications` plugin, the client registration and the tap
   handler, and rebuild natively.
3. The rules and the `deviceTokens`/`pushDeliveries` collections are additive:
   they can stay with no consumer, and no existing collection changes shape.
4. Optionally revoke the stored tokens (`revokedAt`) so nothing keeps a live
   registration.

## Accepted limits

- No per-type preferences and no quiet hours (explicit follow-up, out of this
  ticket).
- No web push: web reports `unavailable`.
- No badge: the app shows no unread badge on the icon.
- A logout while offline may fail to revoke the token immediately; the local
  copy is kept so the next session of that account retries, and the sending
  function still stops sending to a token Expo reports as unregistered. The
  in-app inbox remains the source of truth in the meantime.
- A crash after Expo accepted a batch but before `pushDeliveries` is marked
  `sent` can resend after the 10-minute stale reclaim, and a multi-chunk send can
  resend an earlier chunk on retry. The in-app inbox remains the source of truth;
  the marker prevents the normal retried-event and client-retry duplicates.
- The notification body copy lives in the function bundle and must be deployed
  with it.
- The function does not verify a device locale beyond the stored `es`/`en`; an
  unknown locale falls back to Spanish copy in `push-copy.ts`.

## Verification (28/11/2026)

- `npx tsc --noEmit` ✅ and `npx expo lint` ✅.
- `npx jest --runInBand`: **495 suites / 3383 tests** ✅.
- `npm run check:copy`: **365 TSX** ✅.
- `npm run test:coverage -- --runInBand`: gate OK — **96,54 % statements,
  90,32 % branches, 97,50 % functions, 97,56 % lines**.
- `cd functions && npm run build` ✅.
- `npx firebase deploy --only firestore:rules --dry-run --project misgastos-61e15`
  compiles ✅.

## Pending manual validation

Physical iOS and Android devices are still required: push with the app closed,
tap and back to the friend detail, foreground without a duplicate, a retried
write without a second push, an event caused by the recipient without a push,
logout revoking the token, a denied permission plus the Settings row, the
Android channel and the iOS presentation. The checklist lives in
`docs/project/testing/test-guide.md` §13.

## Follow-up (01/12/2026): permission re-request from Settings

The Settings row now distinguishes a denial the OS will prompt for again from a
permanent block. `resolvePushPermissionAction(state, canAskAgain)` returns
`request` when `canAskAgain` is true and `open-settings` otherwise, so on Android
the native modal can be reopened; iOS and a permanent denial keep the system
settings route. The one-time explained prompt also appears for
`denied + canAskAgain` while it is not dismissed, and pressing the Settings row
persists the dismissal so the prompt does not reappear on the way back.
`usePushPermission` exposes `canAskAgain`, and the native read/request moved to
`features/notifications/lib/push-permission-native.ts` to keep the hook under
150 lines. The Android channel omits `sound` because Expo treats `"default"` as
a custom sound filename and logs `Custom sound 'default' not found`; omitting it
uses the system default. An existing channel keeps its old settings, so clear
the app data or reinstall to recreate it. Token registration also gained an
in-flight guard and a 5-minute cooldown: `getExpoPushTokenAsync` can emit another
token event, and without it the listener re-registered on every event and wrote
`deviceTokens.lastSeenAt` every few seconds. Verified tsc, lint, 495 suites /
3385 tests and `check:copy` (365 TSX).

## Next ticket

TICKET-074 — Integral Visual Redesign and UX Alignment.
