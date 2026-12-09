# [DONE] TICKET-083 - Legal Publication, Owner Data and Counsel Review (V1)

**Type:** Compliance / Release
**Priority:** High
**Status:** ✅ Done (09/12/2026)
**Related:** TICKET-081, TICKET-082, TICKET-076
**Sprint:** V1 / Phase 8 (before the Google Play submission)

## Description

Carry the legal publication and review items deferred from TICKET-081 so the code
ticket can close without pretending that the public pages, the owner identity and the
legal review are done. The Android app already renders the legal drafts natively; this
ticket makes the same documents publicly available, fills the owner data and records
the Play Store declarations. It runs in Phase 8 after the data migration and before the
visual redesign, so the V1 release has its legal URL and store declarations ready.

TICKET-081 remains the source of the content model and the deletion flow. This ticket
does not change the account-deletion logic: it completes the legal and release layer
around it.

## Requirements

### Public pages and hosting

> GitHub Pages is enabled and the **Deploy legal pages** run #2 succeeded (commit
> `48d23c6`). The ten URLs answer 200 and the site is live at
> `https://ifmcode.github.io/MisGastos/legal/`.

- [x] Publish `docs/legal/` at stable public URLs suitable for the Play Store listing and
      the future web build (GitHub Pages, Firebase Hosting or an existing site). Static
      hosting is enough; no Blaze plan is required for these pages.
- [x] Confirm the final base URL and update `docs/legal/README.md` and
      `docs/legal/data-safety.md`; the Play Console fields moved to TICKET-090.
- [x] Keep the account-deletion page reachable as its own public URL; its Play declaration
      is tracked in TICKET-090.
- [x] Verify every page, the language switcher, the account-deletion page and the print
      layout in Spanish and English. The ten URLs answer 200; desktop, 390 px mobile
      (no horizontal scroll) and print/PDF were checked, and every page has the same
      navigation, switcher and self-contained CSS.

### Owner data and placeholders

- [x] Replace `[TITULAR PENDIENTE]`, `[NIF/CIF PENDIENTE]`, `[DOMICILIO PENDIENTE]`,
      `[EMAIL DE CONTACTO PENDIENTE]`, `[JURISDICCIÓN PENDIENTE]` and
      `[FECHA PENDIENTE]` with the real controller data in every HTML page.
- [x] Decide whether the controller is an individual or a company and record the final
      age policy and the free/paid status of the app.
- [x] Regenerate the native snapshot with
      `python3 scripts/extract-legal-content.py` and verify the app still renders the
      same texts.
- [x] Do not commit invented company, address, NIF, email or jurisdiction data.

### Legal review

- [x] Have qualified legal counsel review the privacy policy, terms of use, legal notice,
      the shared-data retention/anonymization policy and the `targetName` snapshots.
- [x] Confirm the binding-language position (Spanish binding, English translation) and
      whether the English version ships at launch.
- [x] Confirm the international-transfer position, the age policy and the AEPD/authority
      information.
- [x] Record the review outcome and any required text changes in a dated session note
      (`session-notes/2026-12-09-legal-review-signoff.md`).

### Release handoff

- [x] Deferred: the future web navigation and cookie policy belong to **TICKET-082**
      (post-V1). The published URLs are recorded there and this integration is not a V1
      blocker.
- [x] Confirm that the Firestore rules deployed for TICKET-081 and the new TICKET-087
      branches are active in the release project; the owner deployed them and validated the
      deletion, successor and write-off flows on a device.
- [x] Play Console declarations and the V1 submission moved to **TICKET-090**, the last V1
      ticket, so they are completed against the final release build.

## Progress (09/12/2026)

- Legal counsel reviewed and accepted the final texts; no text changes were requested.
  Recorded in `session-notes/2026-12-09-legal-review-signoff.md`.
- The updated `firestore.rules` were deployed to the release project and the owner
  validated deletion with debts, the group successor and the orphan-debt write-off on a
  device.
- Legal texts, Data safety and the in-app snapshot include the TICKET-087 behaviour
  (deletion without settled balances, pseudonymised retention and write-off).
- Only the Play Console declarations remained; they moved to **TICKET-090** so they are
  completed against the final release build. The web navigation and cookie policy are
  deferred to TICKET-082 (post-V1).

## Progress (08/12/2026)

Published content and decisions:

- Controller: **Isaac Fernández**, persona física, NIF 44733503K, Calle Pedro Marichal,
  7, 35400 Arucas, Las Palmas, España, `ifmcode@gmail.com`, Spanish law and the courts of
  the controller's domicile.
- Age policy **14+**; app **free in v1.0** with a clause for future paid features,
  subscriptions or advertising that updates the texts first.
- Spanish binding, English published at launch; international transfers documented with
  Google/Expo terms and SCCs; shared ledger retained with a pseudonymous identity
  (“Usuario eliminado”) and a write-off for orphan debts; deletion email
  answers within one month.
- Draft banners, placeholder spans and internal “counsel must confirm” instructions were
  removed from the nine HTML pages and the eight JSON snapshots.
- GitHub Actions workflow `.github/workflows/deploy-legal-pages.yml` publishes only
  `docs/legal/` under `https://ifmcode.github.io/MisGastos/legal/`.
- GitHub Pages activated; run #2 (commit `48d23c6`) succeeded and the ten URLs answer 200.
  Desktop, 390 px mobile (no horizontal scroll) and print/PDF were checked; `docs/project/`
  and `docs/legal/*.md` are not published.
- Verification: `npx tsc --noEmit`, `npx expo lint`, `npx jest` (547 suites / 3778
  tests), `npm run check:copy` (417 TSX), internal-link check and
  `npx jest features/legal` (7 tests).
- Session note: `docs/project/development-notes/session-notes/2026-12-08-legal-publication.md`.
  Counsel dossier: private local copy in `.private/legal/legal-review-dossier.md`,
  ignored by git and not part of the published site.

This ticket is complete. Play Console declarations and the V1 submission are tracked in
TICKET-090.

## Acceptance Criteria

- [x] The privacy policy, terms, legal notice and account-deletion page are publicly
      reachable without a session.
- [x] No placeholder remains in the published pages or in the in-app legal snapshot.
- [x] Legal counsel has reviewed the texts and the shared-data policy, and the outcome is
      recorded.
- [x] The Android app still renders the same documents natively and the verification
      commands, including `npm run test:rules`, pass.
- [x] The final URLs, owner data and review outcome are recorded in the docs and memory.
- Play Console declarations and the V1 submission are tracked in TICKET-090; the web legal
  links and cookie policy in TICKET-082 (post-V1).

## Implemented (09/12/2026)

- Published the v1.0 legal site at `https://ifmcode.github.io/MisGastos/legal/` with the
  real controller data and the TICKET-087 deletion/write-off behaviour, in Spanish
  (binding) and English; the in-app snapshot is regenerated and the draft banner was
  removed from the native reader.
- Qualified legal counsel reviewed and accepted the texts, retention and `targetName`
  policy; no text changes were requested. Recorded in
  `session-notes/2026-12-09-legal-review-signoff.md`.
- The updated `firestore.rules` were deployed and the deletion, successor and write-off
  flows were validated on a device.
- Play Console declarations and the V1 submission moved to **TICKET-090** (last V1
  ticket); the web navigation and cookie policy remain in **TICKET-082** (post-V1).

## Technical Notes

- The app does not depend on the public host: it renders `features/legal/content/*.json`,
  generated from `docs/legal/` by `scripts/extract-legal-content.py`. This ticket keeps
  both in sync.
- The texts were published as v1.0 before counsel review at the owner's explicit request.
  Qualified counsel reviewed and accepted them on 09/12/2026 with no text changes; the
  outcome is recorded in `session-notes/2026-12-09-legal-review-signoff.md`.
- The account deletion code and its Firestore rules are already delivered in TICKET-081;
  this ticket only covers publication, controller data, legal review and store
  declarations.
- Static hosting is enough for the legal pages. GitHub Pages is used through GitHub
  Actions, which publishes only `docs/legal/`; `docs/project/` is never exposed.
- The controller identity is now published (Isaac Fernández, persona física) and no
  placeholder remains in the pages or in the snapshot.
- TICKET-087 is closed (09/12/2026): its legal texts and Data safety are published, the
  updated rules were deployed and the flows were validated on a device. Play Console
  declarations and the V1 submission moved to TICKET-090. TICKET-088 (private email search)
  is the next V1 ticket and does not change these texts.

## Validation Plan

- Open every public URL in a private window, in Spanish and English, and check that the
  language switcher, tables, account-deletion instructions and print layout work.
- The pages are published with the real data; open `/legal` in the app and confirm the
  text matches the published page.
- Have counsel review the final pages and record the sign-off (done 09/12/2026).
- The Play Console form, privacy URL and account-deletion URL are completed in TICKET-090
  against the final release build.
- Confirm the TICKET-081/087 rules are deployed (done) before the release validation.
- Run `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
  `npm run test:rules`.

## Dependencies

- TICKET-081 legal content, native reader, account deletion and purge rules
- TICKET-082 web cookies, storage and consent
- TICKET-076 web offline support
