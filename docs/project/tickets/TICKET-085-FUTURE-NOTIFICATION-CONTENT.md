# TICKET-085 - Notification Content and Delivery Polish (Post-V1)

**Type:** UX / Content / Feature
**Priority:** Medium
**Status:** ⏳ Pending
**Related:** TICKET-052, TICKET-047, TICKET-031, TICKET-074, TICKET-058
**Sprint:** Post-V1 (after TICKET-074 only if the visual identity changes the banner)

## Description

Improve the content and delivery of the notifications the user receives, in the in-app
inbox and in the OS push. Both layers already exist: the inbox lives in
`features/notifications/` with copy in `features/notifications/locales/{es,en}.json`
under `types.*`, and push is delivered by the Cloud Functions in `functions/src`
(`index.ts`, `push-copy.ts`, `push-payload.ts`, `push-delivery.ts`, `push-marker.ts`)
through the Expo Push Service when a `notifications` document is created.

The product problem is content, not transport. The push body is deliberately PII-free
(`functions/src/push-copy.ts`): no name, concept, note or group name ever travels, and
the payload whitelist is ids, `amountCents`, `currency` and booleans, so the lock screen
stays safe. That trade-off produces vague lines such as «Alguien quiere unirse a tu
grupo» or «Tu solicitud para unirte a un grupo fue aceptada», and the inbox can say more
than the push while both describe the same fact. This ticket aligns the message per
event, removes the vague wording where the inbox can be specific, polishes delivery and
records whether lock-screen detail may grow without leaking PII.

The privacy invariant holds unless a recorded decision changes it. This ticket is not a
marketing or campaign notification feature.

## Requirements

### Message architecture per event

- [ ] Build a per-type table covering `settlement-created`, `settlement-updated`,
      `settlement-deleted`, `group-settlement`, `group-expense`, `group-invite`,
      `group-join-request`, `group-join-accepted`, `group-join-rejected`,
      `friend-request` and `friend-request-accepted`, with: what happened, inbox copy,
      push title, push body, action label and tap destination.
- [ ] Keep the inbox as the source of truth and keep resolving every visible string from
      `type` + `payload`; do not move sentences into the stored document.
- [ ] Evaluate a per-event push title instead of the fixed `MisGastos` title in
      `functions/src/push-message.ts`, and record the result.
- [ ] Replace vague wording where the in-app inbox already has the data to be precise,
      and keep an explicit list of the strings that must stay anonymous in the push and
      why.
- [ ] Make every message state what happened and what the user can do next; no dead-end
      copy and no notification whose only action is to disappear.
- [ ] Review the reserved types (`friend-request`, `friend-request-accepted`,
      `group-expense`) whose producer may not exist yet and whose creation the rules may
      still reject, plus `group-invite` and `group-join-request`, whose producers are
      retired in `firestore.rules` while legacy rows stay readable: either keep the copy
      documented as legacy/reserved or remove it, never present it as delivered.

### Inbox and push parity

- [ ] Keep Spanish and English at parity in `features/notifications/locales/{es,en}.json`
      and in `functions/src/push-copy.ts`, and run `npm run check:copy`.
- [ ] Add a parity check between the app copy keys and the function copy keys (a
      colocated test comparing the type lists), since the function bundle cannot import
      the app namespace and both are duplicated on purpose.
- [ ] Document where the inbox, the 4-second foreground banner and the push deliberately
      differ (actor name, group name, amount) and where they must read the same.
- [ ] Ensure one fact counts once: a push, its inbox row and its banner must not look
      like three events.
- [ ] Keep the banner copy and the inbox row copy consistent after every change, and
      check the banner with its 4-second timer and queue.

### Privacy invariant and lock-screen detail

- [ ] Preserve the PII-free push rule: the payload keeps only ids, `amountCents`,
      `currency` and booleans, and the body keeps no name, concept, note or group name.
- [ ] If richer lock-screen detail is considered, evaluate it as an explicit opt-in
      preference per type, record the decision, its default, the threat model and how to
      revert it; never widen the payload silently.
- [ ] If the PII-free rule stays, improve only the in-app copy and record the trade-off
      again in the session note.
- [ ] Verify the rule with tests over the payload whitelist and over the body builder,
      including a missing or malformed amount that must fall back instead of rendering
      `undefined`.
- [ ] Confirm a stale token of a previous session still cannot deep-link the wrong
      account and that a signed-out device receives nothing.

### Delivery polish

- [ ] Define the Android channel name and description, importance, sound and vibration,
      and remember that a channel keeps its settings once created, so a change needs a
      new channel id and a migration note.
- [ ] Review iOS presentation, sound and badge policy; the foreground handler currently
      suppresses the OS notification in favor of the in-app banner and sets the badge
      off, so keep that consistent or change it deliberately.
- [ ] Add grouping/stacking for repeated events (same friend, same group) so a burst of
      settlements does not flood the tray, with a collapse key or thread id where the
      platform supports it.
- [ ] Confirm priority, dedupe with `dedupeKey` and the delivery marker behave under a
      retry, and that no duplicate push arrives for one event.
- [ ] Review quiet hours and per-type preferences: either implement them here or record
      them as an explicit follow-up with the decision, as TICKET-052 left them.
- [ ] Verify the tap destination for every type, including a deleted target that falls
      back to `/notifications`, the back behavior from TICKET-058 and the cold-start
      path.

### Copy review

- [ ] Apply a copy checklist: clarity, length that fits a lock screen, no blame, no
      jargon, one action, correct amount and currency, neutral Spanish and English.
- [ ] Run a review with real users or, at minimum, three reviewers, and record what
      changed after it.
- [ ] Keep the approved copy per type and locale in the session note or a reference
      document under `docs/`, next to the final parity table.
- [ ] Add colocated tests for changed copy resolution, the parity check, delivery
      mapping and target resolution; any new visible app string goes through the
      corresponding locale namespace.

### Validation

- [ ] Verify on a physical iOS and a physical Android device: app closed, app in the
      foreground, grouping, tap and back, denied permission, and a burst of events.
- [ ] Run `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and the
      function build (`cd functions && npm run build`).
- [ ] Record the decisions, the copy table, the parity evidence and the device results in
      a dated note in `docs/project/development-notes/session-notes/`.
- [ ] Update the ticket, `project-memory.md`, `README.md` and the roadmap only when the
      work is truly complete.

## Acceptance Criteria

- [ ] Every supported notification type has one approved title, body and action, with the
      inbox, banner and push consistent for the same fact.
- [ ] No vague line remains where the product already has the data to be specific, and
      the intentionally anonymous strings are listed with their reason.
- [ ] The push payload and body still contain no name, concept, note or group name, or a
      recorded opt-in decision explicitly replaces that rule.
- [ ] Spanish and English stay at parity and the app/function copy parity check passes.
- [ ] Repeated events group or collapse instead of flooding the tray, and a retried write
      still produces one push.
- [ ] Every tap opens the right destination and a missing target falls back to
      `/notifications` with a working back action.
- [ ] The Android channel and the iOS presentation match the documented policy.
- [ ] The copy checklist and the review outcome are recorded.
- [ ] Physical-device evidence and the four verification commands (plus the function
      build) are recorded.
- [ ] No marketing, promotional or scheduled digest notification is introduced.

## Technical Notes

- **Two copy sources by design.** `functions/src/push-copy.ts` cannot import the app
  namespace, so the type list and the es/en keys are duplicated. TICKET-052 documented
  the duplication; this ticket adds the parity check that keeps it honest.
- **The PII-free rule is a product decision, not an oversight.** The current bodies are
  generic because the lock screen is visible to anyone holding the device. Any richer
  body needs an explicit, recorded decision plus a preference, a payload review and new
  tests; it cannot be a copy tweak.
- **Delivery is already implemented.** Cloud Functions fan out one push per active token,
  localize the body by the stored `locale`, revoke a `DeviceNotRegistered` token and
  claim `pushDeliveries/{notificationId}` through `push-marker.ts`. This ticket polishes
  content and presentation; it does not replace the transport.
- **Channel immutability.** The Android `default` channel is created at app start
  (`features/notifications/lib/push-runtime.ts`). Changing its name, importance or sound
  has no effect on installations that already created it, so a real change needs a new
  channel id and a reinstall or clear-data QA step.
- **Foreground suppression stays.** `shouldShowBanner`/`shouldShowList` are false in the
  foreground handler so the in-app banner is the only foreground presentation; a double
  notification is a regression, not a feature.
- **Reserved producers.** `friend-request`, `friend-request-accepted` and `group-expense`
  are read-compatible but may have no writer yet, and the `notifications` rules still
  reject creation outside a participant of the referenced settlement. `group-invite` and
  `group-join-request` keep their legacy rows readable while `firestore.rules` retires
  their producers. Do not document any of them as live events.
- **Out of scope:** email (TICKET-084), web push, rich media, marketing or promotional
  campaigns, scheduled digests and a second notification model.

## Dependencies

- TICKET-052 push transport, delivery marker and payload whitelist
- TICKET-047 in-app inbox, banner, stamps and the `type` + `payload` copy contract
- TICKET-058 notification back behavior and deep-link parent handling
- TICKET-031 es/en namespace conventions and `npm run check:copy`
- TICKET-074 visual identity, only if the banner or channel presentation depends on it
