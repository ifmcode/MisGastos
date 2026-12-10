# Legal pages — MisGastos (Android V1)

Static legal site for MisGastos, prepared for **TICKET-081** and published under
**TICKET-083**. It contains the
privacy policy, terms of use, legal notice and the public account-deletion page in
Spanish and English, plus the Play **Data safety** mapping.

> **Status: version 1.1 was reviewed by counsel and published on 10/12/2026. It adds the deleted-account display-name retention with the «Cuenta eliminada» tag; version 1.0 remains the previous published version.**
> The controller is **Isaac Fernández** (persona física, NIF 44733503K). Qualified legal
> counsel reviewed and accepted the published texts, the shared-data retention and the
> `targetName` policy, with no text changes requested. The pages are live at
> `https://ifmcode.github.io/MisGastos/legal/` from GitHub Actions. The Google Play
> declarations and the V1 submission are tracked in **TICKET-090**. The app bundles the
> same texts as native readers and does **not** depend on this static site being published
> to show the documents.

## Contents

| File | Purpose |
| --- | --- |
| `index.html` | Language selector and links to every document. |
| `privacy-policy.es.html` / `.en.html` | Privacy policy: controller, purposes, legal bases, data map, recipients, transfers, retention, security, rights, age, cookies and contact. |
| `terms.es.html` / `.en.html` | Terms of use: service, account, acceptable use, financial disclaimer, shared data, availability, liability, IP, termination, jurisdiction. |
| `legal-notice.es.html` / `.en.html` | Legal notice: controller details, purpose, IP, liability, links, data protection, cookies, jurisdiction. |
| `account-deletion.es.html` / `.en.html` | Public account-deletion page for the Play declaration: app path, deletion without settling debts, group successor, write-off, reauthentication, online-only, deletion order, shared-data policy and email fallback. |
| `legal.css` | Self-contained responsive, accessible, print-friendly stylesheet. No external fonts, images, scripts or trackers. |
| `data-safety.md` | Google Play Data safety answers mapped to the real data model, with the exact deletion and encryption answers. |
| `README.md` | This file: publishing steps, URL patterns, review checklist, Play steps and published controller data. |

The Spanish pages are the binding version. The English pages are translations for the
app's English-speaking users. Each page states this at the top and links to its
counterpart.

## Titular publicado

These are the real controller details in every page. Do not publish a different name,
NIF, address or email without updating all nine HTML files, the in-app snapshot and the
Play Console.

| Field | Value |
| --- | --- |
| Titular | Isaac Fernández (persona física) |
| NIF | 44733503K |
| Domicilio | Calle Pedro Marichal, 7, 35400 Arucas, Las Palmas, España |
| Correo de contacto | ifmcode@gmail.com (privacidad, soporte y eliminación de cuenta) |
| Jurisdicción | Legislación española y tribunales del domicilio del titular |
| Versión y fecha | 1.1 · 10/12/2026 (published); 1.0 published 08/12/2026 |

Decisions taken for v1.0:

- the controller is an **individual** (persona física), not a company or association;
- the age policy is **14+**, with authorisation from a legal representative for users
  under 18;
- the app is **free in v1.0**; paid features, subscriptions or advertising may arrive
  later and the terms and privacy policy will be updated before enabling them;
- the Spanish version is binding and the **English translation ships at launch**;
- the shared ledger is retained and the deleted user's identity is anonymised; the email
  deletion procedure answers within one month;
- hosting is GitHub Pages through GitHub Actions, publishing only `docs/legal/`;
- no data protection officer is named in the texts.

## In-app snapshot

The Android app does not open these URLs to show the documents. It bundles a
native snapshot of every page in `features/legal/content/*.json` so the reader
works offline and without a browser.

After editing any HTML page, regenerate the snapshot from the repository root:

```bash
python3 scripts/extract-legal-content.py
```

The script extracts the `<article>` headings, paragraphs, lists, tables and the
identity definition list into typed blocks. Run `npx tsc --noEmit` and
`npx jest features/legal` after regenerating. The public pages and the snapshot
must stay in sync; the snapshot is not a second legal source.

## Publishing on GitHub Pages

The repository is `ifmcode/MisGastos` and the site is served from the `main` branch by
the workflow `.github/workflows/deploy-legal-pages.yml`, which publishes **only**
`docs/legal/` under `/legal/`. `docs/legal/index.html` is served at:

```text
https://ifmcode.github.io/MisGastos/legal/
```

Steps (manual, owner, one time):

1. Push `main` with the workflow and this folder.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Run the **Deploy legal pages** workflow if it did not start automatically; it also
   runs on every push that changes `docs/legal/**`.
5. Wait for the deployment and open the index URL above in a private window.
6. Verify every page and the language switcher; GitHub Pages is case-sensitive and the
   file names must match exactly.
7. If the repository is renamed, transferred or published under a custom domain, update
   every absolute URL in this README, `data-safety.md` and the Play Console.

The workflow copies the HTML and CSS into `_site/legal/`, adds a root redirect to
`/legal/` and deploys the artifact. It does not publish `docs/project/`, `docs/legal/*.md`
or any other repository content. The pages are plain HTML and CSS; they need no Jekyll,
build step, JavaScript or external asset.

### Exact URL pattern

Base: `https://ifmcode.github.io/MisGastos/legal/`

| Document | GitHub Pages URL |
| --- | --- |
| Index / language selector | `https://ifmcode.github.io/MisGastos/legal/` |
| Privacy policy (Spanish, binding) | `https://ifmcode.github.io/MisGastos/legal/privacy-policy.es.html` |
| Privacy policy (English) | `https://ifmcode.github.io/MisGastos/legal/privacy-policy.en.html` |
| Terms of use (Spanish) | `https://ifmcode.github.io/MisGastos/legal/terms.es.html` |
| Terms of use (English) | `https://ifmcode.github.io/MisGastos/legal/terms.en.html` |
| Legal notice (Spanish) | `https://ifmcode.github.io/MisGastos/legal/legal-notice.es.html` |
| Legal notice (English) | `https://ifmcode.github.io/MisGastos/legal/legal-notice.en.html` |
| Account deletion (Spanish) | `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html` |
| Account deletion (English) | `https://ifmcode.github.io/MisGastos/legal/account-deletion.en.html` |

The `index.html` file is also reachable as
`https://ifmcode.github.io/MisGastos/legal/index.html`, but the trailing-slash URL is the
canonical one to share.

## Publishing on Firebase Hosting (not used)

GitHub Pages is the chosen host. This section is kept only as a fallback. Static hosting
is enough; **Blaze is not required** for these pages. `firebase.json` has no Hosting
configuration, so using Firebase would require adding one and confirming the `public`
directory before deploying.

### If Hosting already serves `docs/`

```bash
firebase deploy --only hosting
```

Equivalent URLs:

```text
https://<PROJECT_ID>.web.app/legal/
https://<PROJECT_ID>.web.app/legal/privacy-policy.es.html
https://<PROJECT_ID>.web.app/legal/account-deletion.es.html
```

The `firebaseapp.com` domain and any configured custom domain serve the same relative
paths:

```text
https://<PROJECT_ID>.firebaseapp.com/legal/
https://<DOMAIN>/legal/
```

### If Hosting serves another directory

Copy or publish `docs/legal/` under `<public>/legal/`, or configure a rewrite that maps
`/legal/**` to these files. Do not change the Hosting configuration from this folder
without the owner's approval; it is outside this documentation deliverable.

### Exact Firebase Hosting pattern

Base: `https://<PROJECT_ID>.web.app/legal/`

| Document | Firebase Hosting URL |
| --- | --- |
| Index / language selector | `https://<PROJECT_ID>.web.app/legal/` |
| Privacy policy (Spanish) | `https://<PROJECT_ID>.web.app/legal/privacy-policy.es.html` |
| Privacy policy (English) | `https://<PROJECT_ID>.web.app/legal/privacy-policy.en.html` |
| Terms of use (Spanish) | `https://<PROJECT_ID>.web.app/legal/terms.es.html` |
| Terms of use (English) | `https://<PROJECT_ID>.web.app/legal/terms.en.html` |
| Legal notice (Spanish) | `https://<PROJECT_ID>.web.app/legal/legal-notice.es.html` |
| Legal notice (English) | `https://<PROJECT_ID>.web.app/legal/legal-notice.en.html` |
| Account deletion (Spanish) | `https://<PROJECT_ID>.web.app/legal/account-deletion.es.html` |
| Account deletion (English) | `https://<PROJECT_ID>.web.app/legal/account-deletion.en.html` |

Replace `<PROJECT_ID>` and `<DOMAIN>` with the real values. Do not submit a Play listing
with a placeholder host.

## Google Play Console steps

These steps are manual and remain the owner's responsibility. The legal pages are live;
the Play Console declarations are **not** done yet.

### 1. Privacy policy URL

1. Open **Play Console → App content → Privacy policy**.
2. Paste the Spanish, binding URL:
   `https://ifmcode.github.io/MisGastos/legal/privacy-policy.es.html`
   (or the Firebase Hosting equivalent).
3. Confirm the page loads without login, is publicly accessible and is not a PDF.
4. The English translation is available at `privacy-policy.en.html`; the policy itself
   states that Spanish prevails.

### 2. Data deletion

1. Open **Play Console → App content → Data deletion**.
2. Answer that the app provides a way to request deletion.
3. Paste the Spanish account-deletion URL:
   `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html`
   (or the Firebase Hosting equivalent).
4. Describe the in-app path: **Ajustes → Eliminar cuenta**.
5. State that deletion is available with pending 1:1 or group balances, that no
   settled-balance condition applies, that a group owner chooses a successor and the
   ownership is transferred before leaving, that the flow requires reauthentication and
   is online-only, and that shared ledger amounts, dates and the last display name are
   retained for the other participants under the “Cuenta eliminada” tag while the email,
   the public profile and the discoverable identity are deleted (the free-text notes may
   remain as personal data). Mention that the affected participant can close an orphan
   balance with a write-off.
6. Provide the email fallback: `ifmcode@gmail.com`.
7. Do not claim that all data is deleted immediately if the shared-ledger retention
   remains in the policy.

### 3. Data safety

1. Open **Play Console → App content → Data safety**.
2. Use `data-safety.md` as the answer sheet. It maps the real data model, including
   account, financial info, app activity, diagnostics, device IDs and the push token.
3. Declare that the app creates accounts, that data is encrypted in transit, that users
   can request deletion, and that some shared-ledger data is retained for other
   participants.
4. Keep the declared data types consistent with the privacy policy and with the actual
   app. If a feature is not in V1 (for example FullStory), do not declare it.
5. Review the form in the Console; Google changes the wording and categories from time
   to time.

### 4. Store listing and review

1. Confirm the privacy policy field is populated from **App content**.
2. Confirm the account-deletion declaration is saved.
3. Review the store listing for claims that the app does not support (bank connection,
   real money movement, payments, analytics, ads, crash reporting).
4. Submit after the final release build and the Play Console declarations (TICKET-090).

## Review checklist

Use this list before publishing or submitting to Play.

### Owner and legal review

- [x] Replaced `[TITULAR PENDIENTE]`, `[NIF/CIF PENDIENTE]`, `[DOMICILIO PENDIENTE]`,
      `[EMAIL DE CONTACTO PENDIENTE]` and `[JURISDICCIÓN PENDIENTE]` in every page.
- [x] Replaced `[FECHA PENDIENTE]` with 08/12/2026 and keep it updated.
- [x] Qualified legal counsel has reviewed the privacy policy, terms, legal notice and
      account-deletion page, including the shared-data retention and the international
      transfer wording. Accepted on 09/12/2026 with no text changes; see
      `docs/project/development-notes/session-notes/2026-12-09-legal-review-signoff.md`.
- [x] The owner has confirmed the age policy: **14+**, with authorisation from a legal
      representative for users under 18.
- [x] The owner has confirmed that v1.0 is free; paid features, subscriptions or
      advertising may arrive later with a prior update of these texts.
- [x] The owner has confirmed the final hosting URLs and that they are public.
- [x] The owner has confirmed that the English version is published at launch.
- [ ] The `targetName` snapshot and `friendUid` handling in group activity and friend
      references have been reviewed against the erasure policy.
- [x] The email deletion procedure and response period are defined (one month).

### Content consistency

- [ ] The Spanish and English pages say the same thing and both state that Spanish is
      binding.
- [ ] The data map in the privacy policy matches `data-safety.md` and the actual app.
- [ ] The privacy policy names only Google Firebase (Authentication, Firestore, Cloud
      Functions when deployed) and Expo Push Service as subprocessors.
- [ ] The texts do not claim analytics, advertising, crash reporting, session replay,
      bank connections or real money movement.
- [ ] The push section says notifications are transactional, optional, consent-based and
      that no marketing is sent in V1.
- [ ] The deletion page states the exact path, the no-settled-balance rule, the group
      successor and write-off, the reauthentication, the online-only condition, the
      deletion order, the shared-data policy and the email fallback.
- [ ] The legal notice, privacy policy and terms link to each other and back to the
      index.

### Technical checks

- [ ] Open every page at mobile and desktop widths; no horizontal scroll except inside
      the intentionally scrollable tables.
- [ ] Test light mode, dark mode, keyboard navigation, the skip link, focus rings and
      screen-reader headings.
- [ ] Test print/PDF output; the text remains readable.
- [ ] Confirm there are no external fonts, images, scripts or trackers.
- [ ] Confirm there are no browser cookies set by these pages beyond the hosting
      provider's own technical behaviour.
- [ ] Validate the HTML (for example with the W3C validator) and check every internal
      link and language-switcher link.
- [ ] Confirm the GitHub Pages or Firebase Hosting deployment serves the exact file names
      and the trailing-slash index.

### Play Console checks

- [ ] Privacy policy URL loads and matches the policy content.
- [ ] Account-deletion URL loads and matches the deletion page.
- [ ] Data safety answers match `data-safety.md`.
- [ ] The deletion declaration explains the partial retention, not just “all data is
      deleted”.
- [ ] The listing does not promise features that are post-V1 or not enabled.

## Play Data safety mapping (summary)

The full answer sheet is in [`data-safety.md`](data-safety.md). This is the short map:

| Play data type | Collected | Shared | Main purpose | Notes |
| --- | --- | --- | --- | --- |
| Personal info — Email address | Yes | Yes | App functionality, Account management | Public profile readable by signed-in users; Firebase processor. |
| Personal info — Name | Yes | Yes | App functionality, Account management | Display name in the public profile and shared records. |
| Personal info — Other info | Yes | Yes | App functionality, Personalization | Preferred currency and shared-expense wallet preference. |
| Financial info — Other financial info | Yes | Yes | App functionality | Wallets, movements, transfers, categories, shared/group expenses, settlements; no bank or payment data. |
| App activity — Other user-generated content | Yes | Yes | App functionality | Descriptions, notes, wallet/category/group names; shared with participants where applicable. |
| App activity — Other actions | Yes | Yes | App functionality | Friend requests, in-app notifications and read/seen stamps, group activity. |
| App info and performance — Diagnostics | Yes | Yes | App functionality, Security and fraud prevention | Technical logs from Firebase/Expo; no crash-reporting or analytics SDK. |
| Device or other IDs | Yes | Yes | App functionality, Security and fraud prevention | Expo push token, platform, locale and technical identifiers; no advertising ID. |

Not collected: location, contacts, messages, photos or videos, audio, files or docs,
calendar, health and fitness, web browsing, installed apps, purchase history, payment
info.

## Open decisions

| Item | Status |
| --- | --- |
| Controller legal identity | **Individual** (persona física) |
| Legal name, NIF, address, contact email, jurisdiction | Published: Isaac Fernández · 44733503K · Calle Pedro Marichal, 7, 35400 Arucas, Las Palmas · ifmcode@gmail.com · Spanish law |
| Publication date | v1.0 published 08/12/2026; v1.1 reviewed and published 10/12/2026 |
| Age policy | **14+** |
| Price / free / in-app purchases | Free in v1.0; future paid features require a prior text update |
| Hosting choice | **GitHub Pages via GitHub Actions**, only `docs/legal/` |
| Final public URLs and custom domain | GitHub Pages URLs; no custom domain |
| Legal counsel review | **Accepted 09/12/2026** (no text changes) |
| Shared-ledger retention and `targetName` decision | Policy set: retain the ledger and anonymise the user; counsel to confirm |
| Data protection officer | Not named in the texts; counsel to confirm |
| English version at launch | **Published** |
| Email deletion procedure and response period | One month after identity verification |
| Cloud Functions deployment status (the privacy text says “when deployed”) | Pending owner confirmation |

## Maintenance rules

- Edit the Spanish page first; it is the binding version. Then update the English
  translation so both say the same thing.
- Update the `Última actualización` date on every page you change.
- Keep the file names stable: they are the public URLs declared to Google Play.
- Keep the pages self-contained. Do not add external fonts, images, scripts, analytics or
  cookies.
- Keep the language switcher and the document navigation working on every page.
- When the data model changes, update the privacy policy, `data-safety.md`, this README
  and the Play Console together.
- When the shared-data policy or the deletion flow changes, update
  `account-deletion.es.html` / `.en.html` and the Play deletion declaration together.
- Do not add a “delivered” note to the roadmap from this folder; ticket and roadmap
  updates belong to the primary agent and the ticket workflow.

## What this deliverable does not do

- It does not modify application source, tests, Firestore rules or `firebase.json`.
- It does not complete or submit the Google Play Console form; that remains a manual
  owner action.
- It does not replace legal review. The texts were reviewed and accepted by qualified
  counsel on 09/12/2026; the Play declarations and submission are tracked in TICKET-090.
- It does not switch the app, the deletion logic or the Firestore rules to a different
  controller identity.
