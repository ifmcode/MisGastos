# TICKET-089 - Friend Code and Email Visibility Preference

**Type:** Privacy / Post-V1 enhancement
**Priority:** Medium
**Status:** ⏳ Pending (post-V1)
**Related:** TICKET-007, TICKET-061, TICKET-088
**Sprint:** Post-V1 (after V1 ships)

## Description

Add a privacy-preserving way to find people without typing an email: a short, shareable
friend code, plus a per-profile preference that decides whether the email can be used for
search and shown to other users. The preference only ships together with the friend code,
so a user who hides the email still has a way to be added.

This is the long-term replacement for the exact-email search, not a V1 blocker. TICKET-088
already closes the bulk listing without changing the current search.

## Requirements

- [ ] Generate a unique, non-guessable friend code per account and store it in the public
      profile or a dedicated index; regenerate only on explicit request
- [ ] Search by friend code with the same request flow as the email search
- [ ] Add `emailVisibility` to the profile preference with `public` and `hidden`; default
      keeps the current behaviour for existing accounts
- [ ] When `hidden`, the email is not written to `publicProfiles`, the email search returns
      not found and no screen shows it; the friend code still works
- [ ] Show the preference in Settings with clear copy and a warning that hiding the email
      disables email search
- [ ] Keep the email visible to the account owner and to Firebase Authentication
- [ ] Update the privacy policy, terms, Data safety and the in-app snapshot
- [ ] Rules and tests for the code search, the hidden email and the preference change
- [ ] No email enumeration through the friend code or the index

## Acceptance Criteria

- [ ] A user can add a friend by code without revealing either email
- [ ] A user can hide the email and still be found by code
- [ ] The email is not returned by search or shown in profiles when hidden
- [ ] Existing accounts keep their current behaviour until they change the preference
- [ ] The legal texts and the Play answers match the new behaviour
- [ ] The four verification commands pass

## Technical Notes

- Reuse the group join-code pattern from TICKET-061 for generation and collision handling.
- The friend code must not derive from the email or the uid in a reversible way.
- Coordinate with TICKET-082 for the web navigation and cookie policy.
