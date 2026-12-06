# TICKET-086: login password visibility toggle

> Date: 06/12/2026
> Status: TICKET-086 `✅ Done (06/12/2026)`.
> Related: `tickets/[DONE] TICKET-086-LOGIN-PASSWORD-VISIBILITY-TOGGLE.md`,
> TICKET-020 (inline auth errors) and TICKET-031 (per-feature namespaces and
> `npm run check:copy`).

## Context

The login password field had no way to check what was typed: a mistyped character
was invisible and the only recovery was to retype the password. The field lives in
`features/auth/components/login-fields.tsx` and serves both the sign-in and the
sign-up form through `isRegister`, so one control covers both modes. The field had
no button inside it and no visibility state.

The change is presentational only: no validation, auth service, Firebase, money or
Firestore change, and no new dependency (`@expo/vector-icons` was already installed
and `Ionicons` is the established icon source).

## Decision

- **Control inside the field.** The password `TextInput` sits in a `View` styled
  `passwordField` (`features/auth/styles/login.styles.ts`) and the control is an
  absolutely positioned `Pressable` of 44x44 over the 48-high input, with
  `hitSlop={8}` and a 20 px `Ionicons` icon. The icon stays small while the touch
  area meets the 44x44 guideline, and the field is not wrapped in a new container
  that would move the error text.
- **Local state, hidden by default.** `const [passwordVisible, setPasswordVisible] =
  useState(false)` and `secureTextEntry={!passwordVisible}`; `onPress` only flips the
  boolean and never calls `blur()`, `Keyboard.dismiss()` or the submit handler, so
  focus, keyboard and caret stay put.
- **Explicit reset on mode switch.** `useLayoutEffect(() => setPasswordVisible(false),
  [isRegister])` clears the state when the form flips between sign-in and sign-up.
  A layout effect was chosen over `useEffect` so React never paints a frame with the
  password revealed after the switch.
- **Implicit reset after a successful submit.** The component is not kept alive
  across a successful login: the auth flow replaces the login route, so the fields
  unmount and the next visit starts hidden. No extra reset action was needed.
- **Icon and tokens.** Hidden (`eye-outline`, tap to show) uses `theme.muted`;
  visible (`eye-off-outline`, tap to hide) uses `theme.text`. Both come from
  `useFormTheme()`; geometry lives in `login.styles.ts` as `passwordField`,
  `passwordInput` (`paddingRight: 48`), `passwordToggle` and `passwordTogglePressed`
  (pressed opacity), with the base `input` `height: 48` / `borderRadius: 8` intact.
- **Accessibility.** The `Pressable` carries `accessibilityRole="button"`, the
  next-action label (`login.showPassword` / `login.hidePassword`, added to
  `features/auth/locales/{es,en}.json` at parity) and
  `accessibilityState={{ selected: passwordVisible }}`; the icon is
  `accessible={false}` so the announcement is one button, not an icon name. The
  password input keeps its own `accessibilityLabel`.
- **Long passwords.** `paddingRight: 48` reserves the icon column inside the input,
  so the text scrolls under it instead of overlapping; the placeholder and caret are
  unaffected.

## Alternatives rejected

- **Visibility in the login form reducer** (`features/auth/hooks/login-form-reducer.ts`):
  the reducer already has 146 lines against the 150-line soft limit, and this is
  ephemeral UI state with no relation to validation or request state. Adding a field
  and two actions would break the limit and mix concerns.
- **Remount the fields with a `key` on `isRegister`** instead of an explicit reset:
  it would also reset the typed password, name and email, which is a behaviour change
  outside the ticket scope.
- **`useEffect` for the reset:** it runs after paint and can briefly show the password
  after the switch, which is exactly the failure the reset must avoid.
- **Adding `autoComplete` / `textContentType` while touching the field:** the input had
  none, so the toggle keeps autofill behaviour unchanged; adding them correctly needs
  the mode mapping (`current-password` vs `new-password`) and is a separate decision.
- **Extracting the control into its own component:** `login-fields.tsx` stays under
  the 150-line limit (135 lines), so the one-component-per-file rule did not require
  an extraction.

## Consequences

- One affordance for both modes; no data, rule, index, dependency or migration change.
- `features/auth/locales/{es,en}.json` grow by two keys per language; `check:copy`
  keeps the namespaces honest.
- The reauthentication field in
  `features/account-deletion/components/account-deletion-reauth.tsx` (TICKET-081) is a
  second secure input and was deliberately left out, so it still hides its text with
  no toggle.
- No component-render test exists for the state: the repo does not install
  `@testing-library/react-native`, so the verification is manual plus the four
  commands.

## Verification

- `npx tsc --noEmit` and `npx expo lint` clean.
- `npx jest`: **547 suites / 3778 tests**.
- `npm run check:copy`: **417 TSX files**.
- No coverage run was executed for this change, so no coverage figure is claimed.
- Reviewer pass: `approve with nits`. The `useLayoutEffect` reset was applied; the
  remaining nits were accepted (`selected` instead of `checked`, no
  `accessibilityHint`, 2 px of `hitSlop` over the inline error text and the duplicated
  pressed opacity).

## Manual validation

The owner confirmed the full checklist on 06/12/2026: the password is hidden by
default in both modes, show/hide works with the matching icon, a long password does
not collide with the eye, tapping the eye keeps focus, keyboard and caret and does not
submit, the inline error and red border still render, light/dark and VoiceOver/TalkBack
behave, and Spanish/English copy is correct. The visual check was done in the iPhone
17 simulator (iOS 26.5).

## Follow-up

- Share the affordance with `features/account-deletion/components/account-deletion-reauth.tsx`
  in a future task (same visual and accessibility contract, reused as a small shared
  control) instead of duplicating it.
