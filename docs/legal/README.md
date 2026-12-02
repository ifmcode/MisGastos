# Legal pages — MisGastos (Android V1)

Static legal site for MisGastos, prepared for **TICKET-081** and completed for
publication under **TICKET-083**. It contains the
privacy policy, terms of use, legal notice and the public account-deletion page in
Spanish and English, plus the Play **Data safety** mapping.

> **Status: technical draft, not published, not legally reviewed.**
> These texts are not legal advice. Every page carries a draft banner and
> `[FECHA PENDIENTE]`. The controller identity is unknown and is represented by
> placeholders. A qualified lawyer must review the texts before publication, and the
> owner must replace every placeholder. TICKET-081 is closed for the code and in-app
> legal scope; publication, the controller placeholders, the Play Console submission
> and the legal review are tracked in **TICKET-083**. The app bundles these drafts as
> native readers and does **not** depend on this static site being published to show
> the documents.

## Contents

| File | Purpose |
| --- | --- |
| `index.html` | Language selector and links to every document. |
| `privacy-policy.es.html` / `.en.html` | Privacy policy: controller, purposes, legal bases, data map, recipients, transfers, retention, security, rights, age, cookies and contact. |
| `terms.es.html` / `.en.html` | Terms of use: service, account, acceptable use, financial disclaimer, shared data, availability, liability, IP, termination, jurisdiction. |
| `legal-notice.es.html` / `.en.html` | Legal notice: controller details, purpose, IP, liability, links, data protection, cookies, jurisdiction. |
| `account-deletion.es.html` / `.en.html` | Public account-deletion page for the Play declaration: app path, settled-balance rule, ownership blocker, reauthentication, online-only, deletion order, shared-data policy and email fallback. |
| `legal.css` | Self-contained responsive, accessible, print-friendly stylesheet. No external fonts, images, scripts or trackers. |
| `data-safety.md` | Google Play Data safety answers mapped to the real data model, with the exact deletion and encryption answers. |
| `README.md` | This file: publishing steps, URL patterns, review checklist, Play steps and open owner data. |

The Spanish pages are the binding version. The English pages are translations for the
app's English-speaking users. Each page states this at the top and links to its
counterpart.

## Datos pendientes del titular

This box exists only in this README. The legal texts contain the same placeholders and
do **not** invent a person, company, address, NIF, email or jurisdiction.

| Placeholder | What the owner must provide | Where it appears |
| --- | --- | --- |
| `[TITULAR PENDIENTE]` | Legal name of the individual or company that operates MisGastos | Privacy, terms, legal notice, deletion page, footers |
| `[NIF/CIF PENDIENTE]` | Spanish NIF (individual) or CIF (company) | Privacy, terms, legal notice, footers |
| `[DOMICILIO PENDIENTE]` | Full postal address for notices | Privacy, terms, legal notice, deletion page, footers |
| `[EMAIL DE CONTACTO PENDIENTE]` | Privacy, support and deletion-request email | All pages |
| `[JURISDICCIÓN PENDIENTE]` | Governing law and courts, or the clause counsel approves | Privacy, terms, legal notice, footers |
| `[FECHA PENDIENTE]` | Publication / last-updated date | Banner, page metadata, footers |

Additional decisions that are not identity placeholders but are still open:

- whether the controller is an individual or a company;
- whether the app is free, paid or has in-app purchases (the terms deliberately do not
  set a price);
- the final age policy (the draft proposes **18+** and says the controller must confirm
  it);
- whether legal counsel requires a data protection officer;
- the final hosting choice and the final public URLs;
- whether the shared-ledger retention and the `targetName` snapshots satisfy the
  erasure/legitimate-interest balance;
- whether the English version is published at launch or only linked as a translation;
- the email procedure and response period for deletion requests.

## In-app snapshot

The Android app does not open these URLs to show the documents. It bundles a
native snapshot of every page in `features/legal/content/*.json` so the reader
works offline, without a browser and before the static site is published.

After editing any HTML draft, regenerate the snapshot from the repository root:

```bash
python3 scripts/extract-legal-content.py
```

The script extracts the `<article>` headings, paragraphs, lists, tables and the
identity definition list into typed blocks. Run `npx tsc --noEmit` and
`npx jest features/legal` after regenerating. The public pages and the snapshot
must stay in sync; the snapshot is not a second legal source.

## Publishing on GitHub Pages

The repository is `ifmcode/MisGastos` and the site root for these pages is `docs/`, so
`docs/legal/index.html` is served at:

```text
https://ifmcode.github.io/MisGastos/legal/
```

Steps (manual, owner):

1. Push this folder to the default branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select the default branch (usually `main`) and the **`/docs`** folder, then **Save**.
5. Wait for the Pages build to finish and open the index URL above in a private window.
6. Verify every page and the language switcher; GitHub Pages is case-sensitive and the
   file names must match exactly.
7. If the repository is renamed, transferred or published under a custom domain, update
   every absolute URL in this README, `data-safety.md` and the Play Console.

The pages are plain HTML and CSS. They do not need Jekyll, a build step, JavaScript or
any external asset. A `.nojekyll` file is not required for these pages; GitHub Pages can
serve them as static files.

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

## Publishing on Firebase Hosting

Static hosting is enough; **Blaze is not required** for these pages. This ticket does not
change `firebase.json`, so the owner must confirm the current Hosting `public` directory
before deploying.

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

These steps are manual and remain the owner's responsibility. Publishing the pages and
submitting the Play Console declarations are **not** done by this documentation change.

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
5. State that deletion requires every 1:1 friend balance and the user's own net in
   every group to be zero in every currency, that debts between other members do not
   block it, that a group owner must transfer ownership first, that the flow requires
   reauthentication and is online-only, and that shared ledger amounts and dates are
   retained for the other participants while the deleted user is anonymised as
   “Usuario eliminado”.
6. Provide the email fallback: `[EMAIL DE CONTACTO PENDIENTE]`.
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
4. Submit only after the legal review and after every placeholder is replaced.

## Review checklist

Use this list before publishing or submitting to Play.

### Owner and legal review

- [ ] Replace `[TITULAR PENDIENTE]`, `[NIF/CIF PENDIENTE]`, `[DOMICILIO PENDIENTE]`,
      `[EMAIL DE CONTACTO PENDIENTE]` and `[JURISDICCIÓN PENDIENTE]` in every page.
- [ ] Replace `[FECHA PENDIENTE]` with the publication date and keep it updated.
- [ ] Qualified legal counsel has reviewed the privacy policy, terms, legal notice and
      account-deletion page, including the shared-data retention and the international
      transfer wording.
- [ ] The owner has confirmed the age policy (the draft proposes 18+).
- [ ] The owner has confirmed whether the app is free, paid or has in-app purchases.
- [ ] The owner has confirmed the final hosting URLs and that they are public.
- [ ] The owner has confirmed whether the English version is published at launch.
- [ ] The `targetName` snapshot and `friendUid` handling in group activity and friend
      references have been reviewed against the erasure policy.
- [ ] The email deletion procedure and response period are defined.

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
- [ ] The deletion page states the exact path, the settled definition, the group-owner
      blocker, reauthentication, online-only, the deletion order, the shared-data policy
      and the email fallback.
- [ ] The legal notice, privacy policy and terms link to each other and back to the
      index.

### Technical checks

- [ ] Open every page at mobile and desktop widths; no horizontal scroll except inside
      the intentionally scrollable tables.
- [ ] Test light mode, dark mode, keyboard navigation, the skip link, focus rings and
      screen-reader headings.
- [ ] Test print/PDF output; the draft banner and the text remain readable.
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

## Open owner data

| Item | Status |
| --- | --- |
| Controller legal identity (individual or company) | Pending |
| Legal name, NIF/CIF, address, contact email, jurisdiction | Pending |
| Publication date | Pending |
| Age policy (draft proposes 18+) | Pending confirmation |
| Price / free / in-app purchases | Pending confirmation |
| Hosting choice (GitHub Pages, Firebase Hosting or another site) | Pending |
| Final public URLs and custom domain | Pending |
| Legal counsel review | Pending |
| Shared-ledger retention and `targetName` decision | Pending confirmation |
| Data protection officer | Pending confirmation |
| English version at launch | Pending confirmation |
| Email deletion procedure and response period | Pending definition |
| Cloud Functions deployment status (the privacy text says “when deployed”) | Pending |

## Maintenance rules

- Edit the Spanish page first; it is the binding version. Then update the English
  translation so both say the same thing.
- Update `[FECHA PENDIENTE]` on every page you change.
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

- It does not modify application source, tests, Firestore rules, `firebase.json` or the
  Play Console.
- It does not submit the app to Google Play.
- It does not publish the pages, replace the controller placeholders or replace legal
  review; those release steps are tracked in TICKET-083.
- It does not replace legal review. The texts are a technical draft with placeholders.
