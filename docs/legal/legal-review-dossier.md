# Legal review dossier — MisGastos (v1.0)

**Prepared:** 08/12/2026
**Controller:** Isaac Fernández (persona física) · NIF 44733503K · Calle Pedro Marichal,
7, 35400 Arucas, Las Palmas, España · ifmcode@gmail.com
**Status:** the pages are published; this dossier is the input for qualified legal
counsel. It is **not** legal advice.

## 1. What to review

| Document | Spanish (binding) | English (translation) |
| --- | --- | --- |
| Privacy policy | `privacy-policy.es.html` | `privacy-policy.en.html` |
| Terms of use | `terms.es.html` | `terms.en.html` |
| Legal notice | `legal-notice.es.html` | `legal-notice.en.html` |
| Account deletion | `account-deletion.es.html` | `account-deletion.en.html` |
| Play Data safety sheet | `data-safety.md` | — |

Public base URL: `https://ifmcode.github.io/MisGastos/legal/`.

The Spanish text is binding and the English version is a translation. Counsel should
confirm that position and whether the English version can stay published.

## 2. Product facts the texts describe

- Android app for personal and shared finance. It records wallets, movements, transfers,
  categories, shared expenses, groups, balances and settlements.
- The app does **not** connect to banks, move real money, hold funds or process payments.
- Accounts: email/password and Google Sign-In. Email verification is supported.
- Backend: Google Firebase (Authentication, Firestore, Cloud Functions when deployed).
  Push notifications use Expo Push Service. No analytics, ads, crash reporting or session
  replay in v1.0.
- Data is encrypted in transit with HTTPS/TLS. The app does not claim app-level
  encryption of the local SQLite database.
- Local storage: Android private storage (SQLite cache/outbox and AsyncStorage
  preferences); it is deleted on sign-out or account deletion.
- Shared features expose the display name and normalised email in a public profile to
  signed-in users, and the amounts, dates, descriptions and notes of shared records to
  their participants.
- Push notifications are optional, consent-based and transactional; no marketing in
  v1.0.
- Account deletion: **Settings → Delete account**. It is available only when every 1:1
  balance and the user's own net balance in every group are zero in every currency, the
  user is not the owner of a group with other members, there are no pending changes and
  the user is online and reauthenticated. Shared-ledger amounts and dates are retained
  for the other participants; the deleted user's identity is anonymised as “Usuario
  eliminado”. Free-text descriptions and notes may still contain a name.
- Security rules restrict each document to its owner and the authorised participants.

## 3. Decisions already taken by the controller

| Decision | Value |
| --- | --- |
| Controller type | Individual (persona física) |
| Age policy | 14+, with authorisation from a legal representative for users under 18 |
| Price | Free in v1.0; future paid features, subscriptions or advertising will update these texts before being enabled |
| Binding language | Spanish; English translation published at launch |
| International transfers | Google and Expo public data-processing terms, including SCCs where applicable; no separate adequacy decision claimed |
| Shared-data retention | Retain the ledger and anonymise the identity |
| Deletion email | ifmcode@gmail.com; response within one month |
| DPO | Not named in the texts |
| Jurisdiction | Spanish law and the courts of the controller's domicile, with the consumer forum preserved |

## 4. Questions for counsel

1. **Age and capacity.** Data consent from 14 is valid in Spain, but a 14–17 year old
   cannot generally contract. Is the current wording (“14+, with authorisation from a
   legal representative for users under 18”) sufficient, or should the app be 18+?
2. **Legal bases.** Confirm the bases in the privacy policy, especially legitimate
   interest for the shared ledger, security and fraud prevention, and the balance with
   the right to erasure.
3. **International transfers.** Confirm whether the Google/Expo terms and SCCs are enough
   or whether a specific transfer mechanism or additional information is required.
4. **Retention.** Confirm the shared-ledger retention and anonymisation policy, the
   free-text limitation, and the provider backup/log periods.
5. **`targetName` snapshots.** Confirm that name snapshots in group activity and friend
   references, anonymised on deletion, satisfy the erasure/legitimate-interest balance.
6. **Data protection officer.** Confirm whether a DPO is required and, if so, add the
   contact details.
7. **Information duties.** Confirm the legal notice identification (LSSI), the terms,
   the liability limits and the consumer clauses.
8. **Jurisdiction.** Confirm the governing-law and consumer-forum wording.
9. **Deletion procedure.** Confirm the one-month response period, identity verification
   and the email fallback.
10. **Future monetisation.** Confirm that the “free v1.0, future paid features with a
    prior text update” clause is enough before ads or subscriptions are added.
11. **English version.** Confirm that publishing the English translation with the
    Spanish version as binding is acceptable.
12. **Anything missing** for Google Play, the AEPD or Spanish consumer law.

## 5. What counsel should sign off

- The four documents in Spanish and English.
- The shared-data retention and anonymisation policy.
- The `targetName` snapshot handling.
- The age policy and the international-transfer position.
- Any required text change, with the exact replacement wording.

Record the outcome in a dated note under
`docs/project/development-notes/session-notes/` and update TICKET-083.
