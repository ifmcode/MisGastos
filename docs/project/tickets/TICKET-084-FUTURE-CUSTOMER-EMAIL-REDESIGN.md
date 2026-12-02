# TICKET-084 - Customer Email Redesign and Content (Post-V1)

**Type:** Design / Content / Compliance
**Priority:** Medium
**Status:** ⏳ Pending
**Related:** TICKET-083, TICKET-081, TICKET-074, TICKET-021, TICKET-031
**Sprint:** Post-V1 (after TICKET-083; ideally after TICKET-074)

## Description

Redesign the aesthetics and improve the content of every email the customer receives
from MisGastos. Today there is no custom email infrastructure: no Resend, SendGrid,
nodemailer or SMTP sender exists. Every customer email is a Firebase Authentication
template configured manually per project in the Firebase console. The app triggers email
address verification and password reset (`sendEmailVerification` and
`sendPasswordResetEmail` in `features/auth/repositories/firebase-auth.repository.ts`);
the console also exposes the email-change template and reauthentication settings, which
must be confirmed before being described as live, and account deletion reauthenticates
with a credential instead of an email.

Because of that, the app cannot style, translate or version these emails at runtime.
This ticket defines the sender identity, the template design, the copy per email and
locale, the destination of every action link, the legal footer and the deliverability
setup, and verifies the result in real mail clients. It does not add a marketing or
transactional email service.

The contact address, controller identity and public legal URLs must come from
TICKET-083. This ticket never invents a company, address, domain or support mailbox.

## Requirements

### Sender identity and deliverability

- [ ] Consume the final sender identity and public URLs from TICKET-083: contact
      address, privacy policy, terms and account-deletion page. Do not use
      `[EMAIL DE CONTACTO PENDIENTE]` or any other placeholder in a shipped email.
- [ ] Decide and record the from name, from address, reply-to address and sending
      domain, including who owns the domain and the DNS zone.
- [ ] Publish and verify SPF, DKIM and DMARC for that domain, with the exact DNS records
      and the verification result recorded in the session note.
- [ ] Confirm in the Firebase console which templates are enabled for the project and
      which one each app flow triggers, including the email-change template and the
      reauthentication settings. If a flow does not exist in the app, say so instead of
      documenting it as delivered.
- [ ] Confirm the authorized domains and the custom action URL settings, and record
      whether a custom SMTP sender is used or the Firebase default sender stays.

### Visual template

- [ ] Define a mobile-first email shell: logo, palette, typography, spacing, a single
      primary button and a restrained footer, within the HTML the Firebase console
      accepts.
- [ ] Reuse the visual identity decided in TICKET-074 (logo, palette, typography) and
      record which tokens are copied into the template, since the app theme cannot be
      imported into a Firebase template.
- [ ] Keep the layout readable with images blocked, with a max width near 600 px and
      without depending on external webfonts or JavaScript.
- [ ] Make the template dark-mode-safe: contrast holds when the client inverts colors,
      the button remains legible and no information is conveyed by color alone.
- [ ] Provide a plain-text version for every template, or record why the console cannot
      carry one and what the receiving client falls back to.

### Copy per email and locale

- [ ] Write the subject, greeting, body, action label, expiry note, fallback link and
      footer for each template: verification, password reset, email change and
      reauthentication settings where the console exposes them.
- [ ] Produce Spanish and English versions and record how the language is chosen. The
      app supports es/en through `features/*/locales`, but Firebase templates are
      configured once per project and are not localized per recipient, so state the
      limitation and the practical compromise instead of assuming parity by user
      preference.
- [ ] Remove jargon, blame and unexplained codes: each email states what happened, what
      the user must do and how long the link lasts.
- [ ] Keep the approved final copy in a versioned place under `docs/` (the session note
      or a dedicated reference document), because the template text lives in the
      Firebase console and is not covered by `npm run check:copy`.
- [ ] Add colocated tests for any app-side logic that changes (link generation, locale
      selection, error copy). Any new visible app string comes from the corresponding
      locale namespace in `es` and `en`.

### Action link and return to the app

- [ ] Point the action link to the correct destination: the Firebase default handler or
      a custom action URL that returns the user to the app flow (`/verify-email`, the
      password reset flow) where that is supported.
- [ ] Verify the link when the app is not installed, on the web build and on a second
      device, and provide a fallback page or instruction with the link.
- [ ] Confirm the link does not carry more data than Firebase already includes and is
      never logged or forwarded to analytics.
- [ ] Include the published legal and account-deletion URLs from TICKET-083 in the
      footer or the body where the email needs them.

### Legal footer and scope

- [ ] Add a footer that explains why the email was received, the contact address, and
      links to the privacy policy and terms (and the account-deletion page where it
      applies).
- [ ] Record explicitly that the app sends no marketing, newsletter or unsolicited
      email, and do not add a marketing opt-in in this ticket.
- [ ] Treat other transactional emails (for example a deletion confirmation or a
      security notice) as out of scope unless TICKET-083 or a Google Play requirement
      forces them; if it does, open a separate ticket instead of widening this one.
- [ ] Check that a change of sender domain or reply-to keeps the privacy policy, the
      Play data-safety answers and TICKET-083's published pages accurate.

### Accessibility and abuse

- [ ] Add alt text to the logo and any image, use semantic headings, a readable base
      size and link labels that make sense out of context.
- [ ] Review the email with images disabled, at 200 % zoom and with a screen reader or
      text-only view.
- [ ] Document the Firebase rate limits, the abuse cases (repeated resend, address
      probing) and the existing inline handling of `auth/too-many-requests` from
      TICKET-021; no new resend path is added.
- [ ] Preview every template in the console and record a real-client QA matrix (Gmail
      Android, Gmail web, Outlook, Apple Mail) with screenshots in the session note.

### Validation

- [ ] Run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` even
      when only console configuration changes, to prove no app regression.
- [ ] Record the final templates, DNS results, screenshots, copy and language limitation
      in a dated note in `docs/project/development-notes/session-notes/`.
- [ ] Update the ticket, `project-memory.md`, `README.md` and the roadmap only when the
      work is truly complete.

## Acceptance Criteria

- [ ] Every customer email uses the final sender identity, with SPF, DKIM and DMARC
      verified and the domain ownership recorded.
- [ ] The verification, password reset, email change and reauthentication templates or
      settings are configured (or explicitly documented as not used by the app) with the
      new design.
- [ ] Each template has approved Spanish and English copy, a clear subject, an
      explained action and an expiry note.
- [ ] No placeholder remains in any shipped email, and the legal footer points to the
      pages published in TICKET-083.
- [ ] The action link works on a device with the app installed and without it, and the
      fallback is documented.
- [ ] The templates render correctly in Gmail, Outlook and Apple Mail, with images
      blocked, in dark mode and in plain text.
- [ ] The emails pass the accessibility review (alt text, contrast, out-of-context link
      labels).
- [ ] No marketing or unsolicited email is introduced, and future transactional emails
      stay out of scope.
- [ ] The final configuration, copy, DNS records and QA evidence are recorded in a dated
      session note.
- [ ] The four verification commands pass.

## Technical Notes

- **No custom email infrastructure exists.** There is no Resend, SendGrid, nodemailer or
  SMTP integration in the repository. Sending is `sendEmailVerification` and
  `sendPasswordResetEmail` through Firebase Auth; the rest is console configuration, so
  template changes are not visible in a diff and can regress silently.
- **Two sources of truth at most.** The template text and sender live in the Firebase
  console; the approved copy, DNS records and screenshots live in `docs/`. Keep both in
  sync and never describe a console-only change as a code change.
- **Localization limit.** Firebase Auth templates are configured once per project and
  are not localized per recipient language by the app today. The app supports es/en via
  `features/*/locales`, and TICKET-031 explicitly left Firebase Auth emails out of
  scope. This ticket records the compromise instead of promising per-user language.
- **Placeholders are a release risk.** The legal pages in `docs/legal/` still contain
  `[EMAIL DE CONTACTO PENDIENTE]`, and TICKET-083 is where the owner data and public
  URLs are finalised. Do not publish or hardcode provisional data here.
- **Brand dependency.** TICKET-074 defines the final logo, palette and typography; without
  it the template can only reuse the current tokens. The email is a static snapshot of
  the brand, so a later rebrand requires reopening this ticket.
- **Pending context.** `docs/project/development-notes/session-notes/2026-11-06-email-verification.md`
  lists "Configure and test the real email template in the Firebase console" as pending,
  and `2026-11-12-internationalization.md` lists Firebase Auth email templates as out of
  scope. This ticket closes both gaps.
- **Out of scope:** marketing campaigns, newsletters, digests, drip sequences, a
  transactional email provider, in-app email previews and any change to the auth flows
  themselves.

## Dependencies

- TICKET-083 final contact address, controller data and public legal URLs
- TICKET-074 visual identity (logo, palette, typography); the template can ship with the
  current tokens but would then be redone
- TICKET-021 email verification flow and its pending console setup
- TICKET-031 i18n conventions and the existing es/en namespaces
