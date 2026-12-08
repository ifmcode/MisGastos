# TICKET-082 - Web Privacy, Cookies and Consent (Post-V1)

**Type:** Compliance / Web
**Priority:** Medium
**Status:** ⏳ Pending
**Related:** TICKET-076, TICKET-078, TICKET-081, TICKET-083, TICKET-031
**Sprint:** Post-V1 / Web (after TICKET-076)

## Description

Living ticket for the privacy, cookie and consent work required when the web version
ships. It exists now so every future web decision (analytics, marketing, new storage,
third-party scripts) lands in one place instead of being remembered late.

The native Android app does not use browser cookies; the web build does use browser
storage and may add analytics. This ticket covers the browser-specific layer that
TICKET-081 does not: cookie/storage inventory, consent, cookie policy and the web
version of the legal pages. Public hosting, owner placeholders and legal review are
tracked in TICKET-083; this ticket adds the web-specific cookie policy and navigation on
top of the published pages.

## Requirements

### Inventory and classification

- [ ] List every cookie, `localStorage`, `sessionStorage` and IndexedDB key used by the
      web build, its purpose, its owner and its lifetime.
- [ ] Classify each one as **strictly necessary** (Firebase Auth session, language,
      theme, offline flag), **functional** or **analytics/marketing**.
- [ ] Confirm that Firebase Auth persistence and the app preferences are strictly
      necessary and do not require consent, with the legal reasoning recorded.
- [ ] Do not add analytics, advertising pixels, session replay or marketing scripts
      without classifying them first and gating them behind consent.

### Consent and banner

- [ ] Add a cookie/consent banner only if a non-essential cookie or storage is used.
      Rejecting must be as easy as accepting and no non-essential script may load before
      consent.
- [ ] Provide granular choices (analytics and marketing separately when both exist) and
      a way to change or withdraw consent later.
- [ ] Persist the consent decision and re-ask only when the policy or the categories
      change.
- [ ] Add a **Cookies** link in the web footer and a **Privacy** link in the app/web
      settings.
- [ ] Gate FullStory (TICKET-078) and any future analytics behind the analytics consent;
      no capture before consent.

### Legal pages for web

- [ ] Publish a **cookie policy** that matches the inventory and explains how to withdraw
      consent.
- [ ] Consume the published privacy policy, terms and legal notice from TICKET-083,
      with the same controller data and a web-specific section for browser storage.
- [ ] Add the legal pages to the public site navigation and keep them reachable without
      signing in.
- [ ] Review the data map with the web analytics decisions and update the privacy policy
      accordingly.
- **Already published (08/12/2026):** the legal pages are committed at
      `https://ifmcode.github.io/MisGastos/legal/` (GitHub Pages activation pending;
      privacy policy, terms, legal notice and account deletion, each in `.es`/`.en`).
      When the web version lands, the site navigation and the cookie policy must link
      privacy, terms, legal notice and account deletion (ES/EN) to those URLs instead of
      duplicating the texts.

### Quality and validation

- [ ] Add automated checks where possible (no non-essential storage before consent, no
      analytics call before consent).
- [ ] Document the consent model and the legal reasoning in a dated session note.
- [ ] Validate the banner, the rejection path and the withdrawal path in light/dark and
      in Spanish/English.
- [ ] Run the web build, `npx tsc --noEmit`, `npx expo lint`, `npx jest` and
      `npm run check:copy`.

## Acceptance Criteria

- [ ] The web build ships no non-essential cookie or storage before consent.
- [ ] If a banner exists, rejecting is as easy as accepting and the choice can be changed.
- [ ] The cookie policy matches the real inventory and explains withdrawal.
- [ ] Privacy, terms and legal notice are reachable from the public site without login.
- [ ] FullStory and any analytics remain disabled until consent.
- [ ] The consent model and the legal reasoning are recorded in a session note.
- [ ] The four verification commands pass.

## Technical Notes

- **Native vs web:** the Android app uses OS/SDK storage, not browser cookies; this
  ticket starts when TICKET-076 (web offline support) is implemented. TICKET-081 is the
  native/V1 legal ticket.
- **Strictly necessary storage:** Firebase Auth persistence, the language preference, the
  theme preference and the offline flag are functional, not advertising. They still need
  to be listed in the cookie policy even when no banner is required.
- **Analytics:** TICKET-078 (FullStory) is post-V1 and must consume the consent decision
  from this ticket.
- **Legal review:** the cookie policy and the consent text must be reviewed with the
  privacy policy; this ticket does not replace legal counsel.
- **Keep it living:** new storage or third-party scripts must add an inventory row and a
  consent category in the same change.

## Dependencies

- TICKET-076 web offline support (the web build and its storage decisions)
- TICKET-081 privacy policy, terms and legal notice
- TICKET-078 FullStory session replay (consent-gated analytics)
- TICKET-031 i18n (Spanish/English legal pages and banner copy)
