# Legal review sign-off and rules validation (TICKET-083)

**Date:** 09/12/2026
**Ticket:** TICKET-083 - Legal publication, owner data and counsel review
**Status:** review accepted; only the Play Console declarations remain

## Legal review

The owner confirms that **qualified legal counsel reviewed and accepted** the final
documents published on 09/12/2026:

- privacy policy (ES/EN, including data map, bases, recipients, transfers, retention,
  security, rights, age and cookies);
- terms of use (ES/EN);
- legal notice (ES/EN);
- public account-deletion page, including deletion without settled balances, the group
  successor choice, the orphan-debt write-off and the shared-ledger retention;
- the shared-data retention/anonymisation policy and the `targetName` snapshots.

The accepted positions are:

- Spanish is binding and the English translation ships at launch;
- international transfers rely on the public Google/Expo terms and SCCs where applicable;
- the minimum age is **14+**, with authorisation from a legal representative for users
  under 18;
- the AEPD information and the controller data are correct.

**Required text changes:** none. The owner did not report any change requested by counsel
after the review. The review was a sign-off of the texts already published on 09/12/2026,
so the snapshot and the public pages stay as they are.

This note records the owner's confirmation; it does not attach the lawyer's identity or a
separate opinion letter.

## Rules and device validation

- The owner deployed the updated `firestore.rules` to the release project.
- The owner validated on a device: deletion with pending 1:1 and group balances, the group
  successor choice and transfer, and closing an orphan balance from the friend detail and
  the group debt step.
- The emulator rules suite (15 tests) and the rules dry-run passed before deployment.

## Still open

- Play Console: complete the Data safety form from `docs/legal/data-safety.md`, declare the
  privacy-policy URL and the account-deletion URL, and enter the deletion answers with the
  partial retention.
- After Play is submitted, update the ticket, roadmap, README and `project-memory.md` with
  the submission state and close TICKET-083.

## Post-V1

Linking the published pages from the future web navigation and the cookie policy is
tracked in **TICKET-082** and is not part of the V1 close.
