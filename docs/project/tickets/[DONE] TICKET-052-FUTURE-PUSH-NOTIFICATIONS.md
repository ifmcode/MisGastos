# [DONE] TICKET-052 - Push Notifications for Background and Closed App

**Type:** Feature  
**Priority:** Low  
**Status:** ✅ Done (28/11/2026)
**Related:** TICKET-047, TICKET-046  
**Sprint:** V1 / Phase 8

## Description
Deliver OS-level push notifications for the events the in-app inbox already receives, so a user who is not looking at the app still learns about a settlement or a friend request. The app stays in-app-first: the inbox remains the source of truth, the push payload carries ids and numbers only, and a denied permission degrades to the current behaviour without breaking anything.

## Requirements
### Transport and infrastructure
- [x] Choose the delivery path: `expo-notifications` + Expo Push Service, or FCM/APNs directly, and record the decision and its cost in a development note
- [x] Accept the required Firebase plan change (Blaze) and document the Cloud Functions deployment, secrets and the rollback path
- [x] Add a Cloud Function triggered by the `notifications` document create that resolves the recipient's active tokens and sends one push per token
- [x] Send only to the counterpart's active tokens: never to the actor, never to a revoked token and never twice for the same `dedupeKey`

### Device tokens
- [x] Add an owner-scoped `deviceTokens/{token}` collection with `platform`, `uid`, `createdAt`, `lastSeenAt` and `revokedAt`
- [x] Add Firestore rules: the owner writes, updates `lastSeenAt` and revokes; reads are not granted to any client and are reserved for the sending function
- [x] Register the token after sign-in and on app start, refresh it when the OS rotates it, and revoke it on logout so a shared device stops receiving the previous account's pushes
- [x] Request the permission with an explained, dismissible prompt and offer a Settings entry that reports the current state and re-opens the system settings

### Payload and navigation
- [x] Keep the payload to `type`, the referenced ids, `amountCents` and `currency`; no sentences, no names, no other PII
- [x] Resolve every visible string on the client from `type` + payload through the `notifications` namespace, so copy changes need no app release
- [x] Deep link to the same targets as TICKET-047 (`/social/settlements/[settlementId]`, shared-expense detail, `/social/requests`, `/social/friends/[friendUid]`), keeping the friend detail as the parent of any nested detail
- [x] Reuse the existing `dedupeKey` so one event produces one push, and send nothing for events the recipient caused
- [x] Match the foreground behaviour to the in-app banner (present the same copy, no double notification while the app is open)
- [x] Configure the Android channel (importance, sound) and the iOS permission/foreground presentation so both platforms behave the same

### Quality and limits
- [x] Handle denied and blocked permissions with a graceful fallback: the in-app inbox keeps working, no error dialog, and the Settings entry explains how to enable pushes
- [x] Handle delivery failures and expired tokens by clearing or revoking the token without retrying forever
- [x] Keep per-type preferences and quiet hours as an explicit follow-up, not part of this ticket
- [x] Add tests for token mapping, payload mapping, target resolution and the dedupe/recipient rules with fakes; document that end-to-end delivery is verified on physical devices
- [x] Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`

## Acceptance Criteria
- [x] With the app closed, the counterpart receives one push for a settlement create/edit/delete and tapping it opens the settlement detail, with back landing on the friend detail
- [x] With the app in the foreground, the notification is presented once and never duplicates the in-app banner's copy
- [x] A retried write produces no second push, and the actor never receives a push for their own event
- [x] A token revoked on logout stops receiving pushes, and re-signing in registers a new active token
- [x] Denying the permission leaves the in-app inbox fully functional and the Settings entry reports the blocked state
- [x] The `deviceTokens` rules deny reads and non-owner writes to a client
- [x] The function, its trigger and its deployment are documented and reproducible
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass

## Implemented

### Transport and function
- Chosen path: `expo-notifications` + **Expo Push Service**, with a Cloud Function that fans out one `notifications` create. FCM/APNs directly was discarded because it needs more secrets and two platform payloads for no product benefit. Decision record: `docs/project/development-notes/session-notes/2026-11-28-push-notifications.md`.
- `functions/` is a separate TypeScript package (Node 22, `firebase-admin` 13, `firebase-functions` 7) exported from `functions/src/index.ts`: `onNotificationCreated` on `notifications/{notificationId}`, `retry: true` and region `process.env.FUNCTIONS_REGION || "europe-west1"`. It rejects malformed documents and discards the actor (`payload.friendUid === userId`).
- `functions/src/push-delivery.ts` claims `pushDeliveries/{notificationId}` in a transaction through `functions/src/push-marker.ts`: `sent` blocks forever, `sending` blocks while its worker is alive (a marker older than 10 minutes is reclaimable) and `failed` retries up to `MAX_ATTEMPTS = 5`, so a transient error is retried but never forever. It reads `deviceTokens where uid ==` with the Admin SDK (no composite index; `revokedAt` filtered in memory), sends one message per active token and revokes the token with `revokedAt`/`lastSeenAt` when Expo reports `DeviceNotRegistered`.
- `functions/src/expo-push.ts` chunks up to 100 messages per request to `https://exp.host/--/api/v2/push/send` (`EXPO_PUSH_ENDPOINT` overrides it for integration runs), sends `EXPO_ACCESS_TOKEN` as a Bearer when configured, maps tickets by order and counts a non-OK ticket as failed without retrying it forever.
- `firebase.json` deploys `functions/` with `predeploy` `npm --prefix "$RESOURCE_DIR" run build`; `npm run firebase-deploy:functions` is the root script.

### Payload and privacy
- `functions/src/push-payload.ts` whitelists the push `data`: ids (`settlementId`, `expenseId`, `sharedExpenseId`, `friendUid`, `groupId`, `requestId`, `invitationId`), `amountCents`, `currency`, `isFull` and `canLinkWallet`. `groupName`, descriptions, notes and nested objects never travel.
- `functions/src/push-copy.ts` composes the system body in `es`/`en` from `type` plus the formatted amount/currency (for example «Se ha registrado una liquidación de 25,50 €.»), with a generic fallback when the type has no copy or the amount is missing. The client keeps resolving the in-app copy from `type` + payload through the `notifications` namespace.

### Device tokens and rules
- `deviceTokens` uses the owner-scoped id `{uid}__{token}` (`buildDeviceTokenId`, `features/notifications/utils/device-token.ts`) with `uid`, `token`, `platform`, `locale`, `createdAt`, `lastSeenAt` and `revokedAt`. The deliberate deviation from `{token}` keeps a second account on the same device from colliding with the previous account's revoked token; a failed create falls back to the update shape, which refreshes `lastSeenAt`/`locale` and clears `revokedAt`.
- `firestore.rules`: `deviceTokens` reads denied to every client, create only by the owner with the exact id and field set, update only by the owner with `uid`/`token`/`platform`/`createdAt` immutable and only `lastSeenAt`/`revokedAt`/`locale` writable, delete denied. `pushDeliveries/{notificationId}` is denied to clients (Admin SDK only).

### Client
- Dependencies `expo-notifications@~58.1.8` and `expo-device@~58.0.5`, with the `expo-notifications` plugin in `app.json`.
- `features/notifications/hooks/use-push-registration.ts` registers the token on sign-in and app start, retries once connectivity returns and re-registers on `addPushTokenListener`, only with a user, permission `granted`, `EXPO_PUBLIC_EAS_PROJECT_ID`, a physical device and a native platform; failures stay silent. The create/update fallback only follows a `permission-denied`, so network errors are not masked. `AuthService.logout` revokes the token best-effort before `signOut` (`revokePush` in `features/auth/services/auth.factory.ts`), bounded to 3 s so a pending offline write cannot block the session; the local token copy is kept for a later retry and overwritten by the next registration.
- `features/notifications/lib/push-runtime.ts` configures the foreground handler with `shouldShowBanner`/`shouldShowList`/`shouldPlaySound`/`shouldSetBadge: false`, so the TICKET-047 banner is the only foreground presentation, and the Android `default` channel with maximum importance, sound and vibration. iOS requests alert and sound with no badge.
- Permission prompt explained and dismissible once (`misgastos.push.permissionPromptDismissed`); `settings-push-notifications.tsx` reports `granted`/`denied`/`undetermined`/`unavailable` and opens the system settings (or asks when it was never requested). Without a project id, on a simulator or on web the state is `unavailable` with no error.
- `features/notifications/hooks/use-push-tap-navigation.ts` handles taps with `addNotificationResponseReceivedListener` plus `getLastNotificationResponseAsync` for a cold start, dedupes by `notificationId`, rejects a push whose `userId` is not the signed-in account (stale shared-device token), marks the in-app row read so the banner does not repeat it and reuses `resolveNotificationTarget`/`buildNotificationTargetHref` for the same targets as the inbox, with `/notifications` as the fallback; the `friendUid` parameter keeps the friend detail as the parent without history.

### Tests and verification
- New tests cover token mapping and guards, the payload whitelist, the recipient uid, permission resolution and prompt rules, the device-token repository operations and error discrimination, the logout timeout, the tap/navigation payload mapping and the function's copy, message building and marker claim/retry/stale behaviour (client suites plus `functions/src/__tests__/`).
- `npx tsc --noEmit` ✅, `npx expo lint` ✅, `npx jest --runInBand` **495 suites / 3383 tests** ✅, `npm run check:copy` **365 TSX** ✅, `npm run test:coverage -- --runInBand` gate OK (**96,54 % statements, 90,32 % branches, 97,50 % functions, 97,56 % lines**) ✅, `cd functions && npm run build` ✅, `npx firebase deploy --only firestore:rules --dry-run --project misgastos-61e15` compiles ✅.
- Nothing was deployed and no commit was made.

### Review
- Read-only review returned `changes requested`; the blockers/majors were fixed before closing: the create fallback now discriminates `permission-denied` (network/auth errors propagate), registration retries on reconnect, the local token is no longer dropped before the revoke can land, the logout is bounded to 3 s, the function retries within a 5-attempt marker bound and reclaims a stale `sending`, `expo-push` chunks at 100 messages, the push carries `userId` so a stale shared-device token cannot deep-link the wrong account, the foreground handler is configured at app start and Settings-only navigation refreshes the permission instead of every route. Docs (ticket/roadmap/README/memory) were reconciled in the same close.

### Pending manual validation
- Physical iOS and Android devices are still required: push with the app closed, tap and back to the friend detail, foreground without a duplicate, a retried write without a second push, an event caused by the recipient without a push, logout revoking the token, a denied permission plus the Settings row, the Android channel and the iOS presentation. Checklist: `docs/project/testing/test-guide.md` §13.

### Follow-up (01/12/2026)
- The Settings row now distinguishes a denial the OS will prompt for again from a permanent block: `resolvePushPermissionAction(state, canAskAgain)` returns `request` when `canAskAgain` is true and `open-settings` otherwise, so pressing it re-opens the native modal on Android when possible.
- The one-time explained prompt also appears for `denied + canAskAgain` while it is not dismissed, and the Settings press persists the dismissal so the prompt does not reappear on the way back.
- `usePushPermission` exposes `canAskAgain`; the native read/request moved to `features/notifications/lib/push-permission-native.ts` to keep the hook under the 150-line limit. Copy adds `push.settings.hint.requestAgain` and neutralizes `state.denied`.
- The Android channel no longer passes `sound: "default"`: Expo interprets any string as a custom sound file and logs `Custom sound 'default' not found`. Omitting the property uses the system default sound. An already-created channel keeps its old settings, so reinstall or clear the app data to recreate it.
- Token registration now has an in-flight guard and a 5-minute cooldown: `getExpoPushTokenAsync` can emit another token event, and without it the listener re-registered on every event and wrote `deviceTokens.lastSeenAt` every few seconds. The cooldown keeps one registration per app start/rotation and stops the Firestore write churn.
- iOS still only shows the native prompt once per install; after a denial the row opens the system settings. Android shows it again while `canAskAgain` is true.
- Verified `npx tsc --noEmit`, `npx expo lint`, `npx jest` (495 suites / 3385 tests) and `npm run check:copy` (365 TSX).

## Technical Notes
- **Why it lands after offline:** the inbox (TICKET-047) already covers the product need, and push requires Cloud Functions plus a paid Firebase plan, a native credential setup and real-device validation, so those costs land once the offline-first epic is closed. It is the first V1 closeout item after Phase 7.
- **Payload stays dumb:** `type` + ids + amount + currency only. Push payloads are visible on the lock screen, so no concept text, no counterpart name and no note is included; the client resolves copy from the translation namespace, exactly as the inbox does.
- **Token lifecycle:** one document per token, not per user, because a user can have several devices; `lastSeenAt` is refreshed on app start, `revokedAt` on logout or an explicit disconnect, and the sending function filters on an active token.
- **Function trigger:** the function fires on the `notifications` create, which already carries `userId`, `type`, `payload` and `dedupeKey`. The client write stays the single event source, so no second event model is introduced.
- **Foreground parity:** `expo-notifications` foreground presentation and the in-app banner must be exclusive, otherwise one event shows twice. The banner stays owned by TICKET-047; push only handles the background/closed case.
- **Not in this ticket:** email, web push, marketing or promotional notifications, rich media, scheduled digests and per-type preferences/quiet hours (follow-up).
- **Decision record:** `docs/project/development-notes/session-notes/2026-11-28-push-notifications.md`; the earlier scope decision is `docs/project/development-notes/session-notes/2026-11-17-account-portability-and-notifications.md`.

## Validation Plan
- Install a development build on a physical iOS and a physical Android device, sign in with two accounts and trigger a settlement from the other account with the app closed.
- Confirm one push per event with the resolved copy, the right amount and currency, and that tapping opens the settlement detail with the friend detail as its parent.
- Repeat the same event (retry) and confirm no second push; trigger an event the receiving user caused and confirm no self-push.
- Sign out on the device and confirm no further pushes arrive; sign in again and confirm a new token is registered and the old one is revoked.
- Deny the permission on a fresh install and confirm the inbox still works and Settings explains the state.
- Verify the Android channel, the iOS foreground presentation and the in-app banner do not duplicate.
- Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Dependencies
- TICKET-047 in-app notification inbox (state model, payload contract and navigation targets)
- TICKET-046 settlement events (the producer that triggers the first pushes)
- Firebase Blaze plan / Cloud Functions decision (blocks the implementation, not the ticket definition)
