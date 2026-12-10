# Google Play Data safety — MisGastos (Android V1)

**Status:** published with the legal pages on 08/12/2026 for **TICKET-083**. Legal review
accepted on 09/12/2026. The Google Play Data safety form is **not submitted yet**; the
declarations and submission are tracked in **TICKET-090**.
**Source of truth:** `docs/project/tickets/[DONE] TICKET-081-LEGAL-PRIVACY-AND-ACCOUNT-DELETION.md`,
`docs/project/tickets/[DONE] TICKET-083-FUTURE-LEGAL-PUBLICATION-AND-REVIEW.md`,
`docs/project/tickets/TICKET-090-PLAY-CONSOLE-DECLARATIONS-AND-SUBMISSION.md`,
`docs/project/development-notes/session-notes/2026-12-09-legal-review-signoff.md`
and the privacy policy in this folder.
**Privacy policy URL:** `https://ifmcode.github.io/MisGastos/legal/privacy-policy.es.html`
**Account deletion URL:** `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html`

> **Play Console still pending.** These answers describe the V1 release. Verify every
> answer against the final release build and complete the form in TICKET-090. The legal
> review was accepted on 09/12/2026. The published pages already use the real controller
> data (Isaac Fernández, NIF 44733503K) and the 14+ age policy.
> Google Play changes the Data safety wording and categories from time to time; check the
> current Console form before entering the values.

## How to read the “Shared” column

Google Play treats data as **shared** when it is transferred to a third party. This sheet
marks **Yes** conservatively whenever data reaches Google Firebase, Expo Push Service or
other users. The **Recipients** column distinguishes service providers/processors from
other users. This avoids under-declaring; the privacy policy names both processors.

**Collected** means data that leaves the device. Preferences stored only in AsyncStorage
(theme, language, dismissed prompt) are **not collected** for Play purposes. Local SQLite
cache mirrors data that is already collected in Firebase, so it is not a separate data
type.

## Summary answers

| Play Console question | Answer | Notes |
| --- | --- | --- |
| Does your app collect or share any of the required user data types? | **Yes** | Account, personal finance, shared/group finance, notifications, diagnostics and device IDs. |
| Is all of the user data collected by your app encrypted in transit? | **Yes** | HTTPS/TLS to Firebase and Expo. |
| Do you provide a way for users to request that their data is deleted? | **Yes** | In-app **Ajustes → Eliminar cuenta**, public URL and email fallback. |
| Can users create an account in your app? | **Yes** | Email/password and Google. |
| Is some data retained after a deletion request? | **Yes** | Shared-ledger amounts/dates and the last display name for the participants who already saw it, under the «Cuenta eliminada» label; the email, public profile and search index are deleted (pseudonymous uid) and free-text notes may remain as personal data. Provider backups/logs and legal obligations may also apply. |
| Have you had an independent security review? | **No** | Do not claim one. |
| Do you use data for advertising or marketing? | **No** | No ads, no marketing notifications in V1. |
| Do you sell data? | **No** | No sale or rent. |
| Do you use analytics, crash reporting or session replay? | **No** | No analytics, crash-reporting or session-replay SDK in V1. FullStory is post-V1 and not enabled. |

## Data types

| Play category / data type | Collected | Shared | Recipients | Required or optional | Purposes | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| **Personal info — Email address** | Yes | Yes | Other signed-in users (public profile); Google Firebase (processor) | Required | App functionality; Account management | Exact-email search uses `publicProfiles` (display name + normalised email). Email verification status is kept in the account. |
| **Personal info — Name** | Yes | Yes | Other signed-in users (public profile and shared records); Google Firebase (processor) | Required | App functionality; Account management | Display name; appears in the public profile and to participants of shared/group records. On account deletion, the last display name is retained for the people who already saw it (friends and group members), labelled «Cuenta eliminada»; the email and public profile are deleted. |
| **Personal info — Other info** (preferred currency; shared-expense wallet preference) | Yes | Yes | Google Firebase (processor) | Required for the profile feature | App functionality; Personalization | Profile preferences. The user can change them. |
| **Personal info — Other info** (theme, language, dismissed push prompt) | No | No | Device only (AsyncStorage) | Optional | App functionality; Personalization | Stored only on the device; not transmitted to a server. |
| **Financial info — Other financial info** (personal wallets, movements, transfers, categories, balances) | Yes | Yes | Google Firebase (processor); no other users | Required | App functionality | User-entered records. No bank connection, no payment method, no real money movement. |
| **Financial info — Other financial info** (shared expenses, settlements, group expenses, group settlements, shared balances) | Yes | Yes | Other participants; Google Firebase (processor) | Required only if the user uses social/group features | App functionality | Amounts, dates, descriptions and notes are visible to participants. On account deletion, amounts/dates and the last display name are retained for the participants who already saw them (labelled «Cuenta eliminada»), the email and public profile are deleted, and the affected participant can close an orphan balance with a write-off. |
| **App activity — Other user-generated content** (wallet/category/group names, descriptions, notes) | Yes | Yes | Other participants where shared; Google Firebase (processor) | Optional / feature-dependent | App functionality | Free-text fields may contain personal data. They cannot always be reliably scrubbed from shared records. |
| **App activity — Other actions** (friend requests, in-app notifications, read/seen stamps, group activity) | Yes | Yes | Other participants for shared/group activity; Google Firebase (processor) | Optional / feature-dependent | App functionality | Includes notification payload IDs and amounts, not names/concepts/notes in push. Group activity keeps the last display name snapshot for members and former members; after deletion it is shown with the «Cuenta eliminada» label. |
| **App info and performance — Diagnostics** | Yes | Yes | Google Firebase and Expo (processors) | Technical; not user-controlled | App functionality; Security and fraud prevention | Technical logs, errors, timestamps and identifiers. No crash-reporting SDK and no product analytics. |
| **Device or other IDs** (Expo push token, platform, locale, technical installation identifiers) | Yes | Yes | Expo Push Service and Google Firebase (processors) | Optional for push; technical for the service | App functionality; Security and fraud prevention | No advertising ID. The token is revoked on logout/deletion and `DeviceNotRegistered` tokens are revoked. |

## Data types not collected

Do **not** declare these; the app does not collect them:

- **Location:** approximate or precise.
- **Personal info:** address, phone number, race or ethnicity, political or religious
  beliefs, sexual orientation.
- **Financial info:** user payment info, purchase history, credit score.
- **Health and fitness.**
- **Messages:** emails, SMS or in-app messages (the app has transactional notices, not a
  messaging product).
- **Photos and videos, audio, files and docs.**
- **Calendar, contacts.**
- **Web browsing.**
- **Installed apps.**
- **App activity — App interactions / in-app search history:** no analytics SDK; the app
  records its own notifications and activity as “Other actions”.
- **App info and performance — Crash logs:** no dedicated crash-reporting SDK; provider
  technical logs are declared under “Diagnostics”.
- **Device or other IDs — Advertising ID:** the app does not use the advertising ID.

## Account deletion answers

Use these answers in **Play Console → App content → Data deletion**.

| Question | Answer |
| --- | --- |
| Does the app provide a way to request data deletion? | **Yes.** |
| Deletion URL | `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html` (English: `account-deletion.en.html`). |
| In-app path | **Ajustes → Eliminar cuenta** (Settings → Delete account). The action is at the bottom of Settings, separate from sign-out. |
| Requirements | The user can request deletion with outstanding 1:1 or group balances; no settled-balance condition applies. If the user owns a group with other members, the app asks them to choose a successor and transfers ownership before leaving. The user must reauthenticate and be online with no pending changes. |
| What is deleted | Account, profile, public profile, display name, personal wallets, movements, transfers, categories, notifications, device tokens, local SQLite/AsyncStorage data, pending requests/invitations/join requests, and the Firebase Auth user. |
| What is retained | Shared-ledger amounts, dates and other participants' data, plus the deleted user's last display name for the participants who already saw it under the «Cuenta eliminada» label (pseudonymous uid); the email and public profile are deleted. Free-text descriptions/notes may still contain a name and are retained as personal data. Provider backups/logs and data needed for legal obligations may be retained. |
| Can the user sign in afterwards? | **No.** The account cannot sign in and cannot be found by exact-email search. Registering again with the same email creates a new account without the previous data. |
| Email fallback | `ifmcode@gmail.com`, with the subject “Eliminar cuenta de MisGastos”. Identity verification applies; if the user owns a group, the request asks for a successor. No settled-balance condition applies. |
| Partial failure | The flow is designed to be retryable and does not leave the account half-deleted. |

## Encryption and security answers

- **Encrypted in transit:** **Yes.** The app uses HTTPS/TLS for Firebase Authentication,
  Firestore, Cloud Functions and Expo Push Service.
- **Encrypted at rest:** do not claim app-level encryption of the local SQLite database.
  Google/Firebase encrypts its infrastructure under its terms; Android protects the app's
  private storage. The draft privacy policy says this explicitly.
- **Independent security review:** **No.**
- **Data safety contact:** `ifmcode@gmail.com`.

## Play Console entry checklist

1. **App content → Data safety → Data collection and security.**
   - Collects or shares required data: **Yes**.
   - Encrypted in transit: **Yes**.
   - Account creation: **Yes**.
   - Deletion request: **Yes**.
2. **Data types.** Add the rows above that say **Collected: Yes**. For each one, select the
   stated purposes and whether it is required or optional. For the “Shared” rows, list the
   recipients and purposes.
3. **Deletion.** Answer **Yes**, add the URL and the in-app path, and describe the partial
   retention. Do not answer “all data is deleted” while the shared-ledger policy retains
   amounts/dates for other participants.
4. **Review.** Compare the form with `privacy-policy.es.html`, `account-deletion.es.html`
   and the actual release build. Remove any declaration for a feature that is not in V1.
5. **Submit** only after the owner replaces the placeholders and legal counsel approves the
   texts.

## Open items

See the “Open decisions” table in [`README.md`](README.md). The blocking items for this
sheet are:

- the Play Console form and both URL declarations (manual, owner);
- confirmation that the deletion flow and in-app links are in the release build;
- legal review of the privacy policy, terms, legal notice, deletion page, shared-data
  retention and `targetName` policy;
- confirmation that no analytics, ads or crash-reporting SDK is added before submission.
