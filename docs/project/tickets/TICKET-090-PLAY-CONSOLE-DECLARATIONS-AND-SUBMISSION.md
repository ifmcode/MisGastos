# TICKET-090 - Google Play Console Declarations and V1 Submission

**Type:** Release / Compliance
**Priority:** High
**Status:** ⏳ Pending
**Related:** TICKET-083, TICKET-088, TICKET-091, TICKET-092, TICKET-074, TICKET-040
**Sprint:** V1 / Phase 8 (last V1 ticket; V1 ships when this closes)

## Description

The legal documents, owner data and counsel review are closed in TICKET-083. This is the
release step: create or complete the Google Play Console listing, enter every declaration
against the **final** release build, upload the Android App Bundle and submit V1.

Do it only when the app is final (after TICKET-088, TICKET-091, TICKET-092, TICKET-074 and
TICKET-040). The
declarations must match the build that is uploaded, not an earlier one. The legal pages are
already published at `https://ifmcode.github.io/MisGastos/legal/`.

## Requirements

### Play Console setup and listing

- [ ] Create or complete the app in Play Console with the final name, package
      `com.misgastos.app`, default language, category and contact email
      (`ifmcode@gmail.com`)
- [ ] Complete the store listing with the final short and full description, icon, feature
      graphic, phone screenshots and 7-inch/10-inch assets taken from the final UI
      (TICKET-074)
- [ ] Confirm the developer account type and complete developer verification; if it is a
      new personal account, run the required closed test (12 testers for 14 days) before
      production
- [ ] Complete the content rating questionnaire and set the target audience to **14+**
- [ ] Declare **no ads**, no news app, no COVID-19 app, no government app and no real-money
      financial features (the app records finance but does not move money, connect to banks
      or process payments)
- [ ] Provide app-access test credentials for review, or explain the login path

### Data safety and deletion

- [ ] Complete **App content → Data safety** from `docs/legal/data-safety.md` and verify
      every answer against the uploaded build
- [ ] Declare **no** analytics, crash reporting, session replay, advertising or security
      review
- [ ] Declare the email address, name, other personal info, financial info, user-generated
      content, other actions, diagnostics and device IDs that the sheet lists; do not
      declare location, contacts, messages, photos, files, calendar, health, web browsing
      or installed apps
- [ ] Declare that users can request deletion, with the partial shared-history retention
      (amounts, dates and the last known display name for the people who already saw it,
      labelled «Cuenta eliminada») and the deletion of the email and the public profile
- [ ] Complete **App content → Data deletion** with
      `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html`, the in-app path
      **Ajustes → Eliminar cuenta**, no settled-balance condition, the group successor and
      the write-off, and the email fallback `ifmcode@gmail.com`
- [ ] Declare the privacy-policy URL
      `https://ifmcode.github.io/MisGastos/legal/privacy-policy.es.html`

### Release build

- [ ] Build the final Android release (AAB) with the production Firebase project and
      `EXPO_PUBLIC_LEGAL_BASE_URL` pointing at the published legal site
- [ ] Confirm the release build has no debug menu, no test data, no analytics/ads/crash
      SDK and the legal reader renders the same texts as the published pages
- [ ] Confirm the `firestore.rules` deployed for TICKET-081/087 are active in the release
      project
- [ ] Confirm the package, `versionCode`, `versionName`, signing key and target SDK are
      final
- [ ] Run the full verification: `npx tsc --noEmit`, `npx expo lint`, `npx jest`,
      `npm run check:copy` and `npm run test:rules`

### Submission and record

- [ ] Upload the AAB to internal testing, run the smoke test on a physical device and
      promote to closed/open testing if the account requires it
- [ ] Submit the production release and record the submission date and review state
- [ ] Update the ticket, roadmap, README and `project-memory.md` with the submission state
      and close TICKET-090 (V1 ships)

## Acceptance Criteria

- [ ] The Play Console listing, content rating, target audience and declarations match the
      uploaded release build and the published legal texts
- [ ] Data safety, data deletion and the privacy-policy URL are saved in Play Console
- [ ] The final AAB is uploaded, smoke-tested and submitted
- [ ] The submission date, review state and final URLs are recorded
- [ ] `npx tsc --noEmit`, `npx expo lint`, `npx jest`, `npm run check:copy` and
      `npm run test:rules` pass
- [ ] TICKET-090 is closed and V1 is declared shipped

## Dependencies

- TICKET-083 legal publication and counsel review (done)
- TICKET-088 private email search (V1)
- TICKET-074 visual redesign (final screenshots)
- TICKET-040 Storybook (last development ticket before this release step)
- TICKET-082 web cookies is post-V1 and is not a dependency

## Technical Notes

- The Play Console declarations are manual; no agent deploys them.
- Do not declare post-V1 features (web app, FullStory, analytics) in V1.
- The account-deletion page and the privacy policy are already public; only the Console
  fields remain.
- If Google changes the Data safety wording or categories, follow the live Console form and
  keep `docs/legal/data-safety.md` as the source sheet.
