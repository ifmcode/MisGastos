# TICKET-083 - Legal Publication, Owner Data and Counsel Review (V1)

**Type:** Compliance / Release
**Priority:** High
**Status:** 🚧 In progress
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

- [ ] Publish `docs/legal/` at stable public URLs suitable for the Play Store listing and
      the future web build (GitHub Pages, Firebase Hosting or an existing site). Static
      hosting is enough; no Blaze plan is required for these pages.
- [ ] Confirm the final base URL and update `docs/legal/README.md`,
      `docs/legal/data-safety.md`, the Play Console and any public link that still uses
      the provisional `https://ifmcode.github.io/MisGastos/legal` pattern.
- [ ] Keep the account-deletion page reachable as its own public URL and declare it in
      Google Play.
- [ ] Verify every page, the language switcher, the account-deletion page and the print
      layout in Spanish and English.

### Owner data and placeholders

- [ ] Replace `[TITULAR PENDIENTE]`, `[NIF/CIF PENDIENTE]`, `[DOMICILIO PENDIENTE]`,
      `[EMAIL DE CONTACTO PENDIENTE]`, `[JURISDICCIÓN PENDIENTE]` and
      `[FECHA PENDIENTE]` with the real controller data in every HTML page.
- [ ] Decide whether the controller is an individual or a company and record the final
      age policy and the free/paid status of the app.
- [ ] Regenerate the native snapshot with
      `python3 scripts/extract-legal-content.py` and verify the app still renders the
      same texts.
- [ ] Do not commit invented company, address, NIF, email or jurisdiction data.

### Legal review

- [ ] Have qualified legal counsel review the privacy policy, terms of use, legal notice,
      the shared-data retention/anonymization policy and the `targetName` snapshots.
- [ ] Confirm the binding-language position (Spanish binding, English translation) and
      whether the English version ships at launch.
- [ ] Confirm the international-transfer position, the age policy and the AEPD/authority
      information.
- [ ] Record the review outcome and any required text changes in a dated session note.

### Play Store and web declarations

- [ ] Complete the Google Play **Data safety** form from `docs/legal/data-safety.md` and
      verify every answer against the release build.
- [ ] Declare the privacy-policy URL and the account-deletion URL in the Play Console.
- [ ] Add the published legal pages to the future web navigation and cookie policy
      tracked in TICKET-082.
- [ ] Confirm that the Firestore rules deployed for TICKET-081 are active in the release
      project before the final release validation.
- [ ] Update the ticket, roadmap, README and `project-memory.md` with the published URLs,
      the legal-review outcome and the Play submission state.

## Acceptance Criteria

- [ ] The privacy policy, terms, legal notice and account-deletion page are publicly
      reachable without a session.
- [ ] No placeholder remains in the published pages or in the in-app legal snapshot.
- [ ] Legal counsel has reviewed the texts and the shared-data policy, and the outcome is
      recorded.
- [ ] The Play Console Data safety form, privacy URL and account-deletion URL match the
      real data map and the published texts.
- [ ] The web legal links and cookie policy tracked in TICKET-082 point to the published
      pages.
- [ ] The Android app still renders the same documents natively and the four verification
      commands pass.
- [ ] The final URLs, owner data and review outcome are recorded in the docs and memory.

## Technical Notes

- The app does not depend on the public host: it renders `features/legal/content/*.json`,
  generated from `docs/legal/` by `scripts/extract-legal-content.py`. This ticket keeps
  both in sync.
- The texts are a technical draft, not legal advice. Publication before counsel review is
  a release risk and must be an explicit owner decision.
- The account deletion code and its Firestore rules are already delivered in TICKET-081;
  this ticket only covers publication, controller data, legal review and store
  declarations.
- Static hosting is enough for the legal pages. If Firebase Hosting is used, confirm the
  hosting `public` directory; do not expose `docs/project/`.
- The current controller identity is unknown, so the legal pages intentionally contain
  placeholders and must not be presented as final.

## Validation Plan

- Open every public URL in a private window, in Spanish and English, and check that the
  language switcher, tables, account-deletion instructions and print layout work.
- Replace the placeholders in a staging copy, regenerate the snapshot, open `/legal` in
  the app and confirm the text matches the published page.
- Have counsel review the final pages and record the sign-off.
- Complete the Play Console form in a draft, compare every answer with
  `data-safety.md`, then submit the privacy URL and account-deletion URL.
- Confirm the TICKET-081 purge rules are deployed before the release validation.
- Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.

## Dependencies

- TICKET-081 legal content, native reader, account deletion and purge rules
- TICKET-082 web cookies, storage and consent
- TICKET-076 web offline support
