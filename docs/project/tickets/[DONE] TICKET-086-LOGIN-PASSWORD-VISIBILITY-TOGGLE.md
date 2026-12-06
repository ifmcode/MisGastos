# [DONE] TICKET-086 - Login Password Visibility Toggle

**Type:** UX / Improvement
**Priority:** Medium
**Status:** ✅ Done (06/12/2026)
**Related:** TICKET-020, TICKET-031, TICKET-074, TICKET-081
**Sprint:** V1 / Phase 8 (before TICKET-083)

## Description

The login password field gives no way to check what was typed: a mistyped character is invisible and the only recovery is to retype the whole password. Add an eye control **inside** the password field, at its right edge, that toggles the typed password between hidden and visible without leaving the field.

The password input lives in `features/auth/components/login-fields.tsx` (`<TextInput secureTextEntry>` inside the `fieldGroup` / `input` styles of `features/auth/styles/login.styles.ts`). The same component renders the sign-in and the sign-up form through `isRegister`, so one toggle covers both modes. The field has no button inside it today.

The affordance is a small, self-contained UI addition: no validation, service, Firebase or data change, and no new dependency. `@expo/vector-icons` v15 is already installed and `Ionicons` is used across the app, so the control uses `eye-outline` / `eye-off-outline`.

## Requirements

### The control inside the field

- [x] Render the eye control inside the password field, vertically centered at its right edge, over the input's right padding
- [x] Keep a hit target of at least 44x44 via a padded `Pressable` wrapper plus `hitSlop`, so the icon can stay small while the touch area meets the guideline
- [x] Tint the icon with the theme (`useFormTheme()` already used by the field: `muted`, or `text` when pressed/active) so it is legible in light and dark mode; no hardcoded color in the component
- [x] Put the new styles in `features/auth/styles/login.styles.ts` as a base style plus a pressed variant, reusing the existing tokens
- [x] Keep the `input` `height: 48` and `borderRadius: 8` unchanged so the control sits inside the current field, not on top of a new container

### Behavior

- [x] Tapping the control toggles `secureTextEntry` between hidden and visible and switches the icon between `eye-outline` (hidden, tapping shows) and `eye-off-outline` (visible, tapping hides)
- [x] The control shows a pressed state and never submits the form or triggers the primary action
- [x] The password stays hidden by default on every mount
- [x] The visibility resets to hidden when the mode changes (`isRegister` flips between sign-in and sign-up) and after a successful submit; it is never persisted across screens or sessions
- [x] Tapping the control does not blur the input, does not dismiss the keyboard and does not move the caret expectation of the typed text

### Layout and field integrity

- [x] Add right padding to the password input so long text never collides with or hides behind the icon, and keep the placeholder and the caret unaffected
- [x] Leave the name and email fields untouched
- [x] Do not regress the password field's autofill behavior: the input currently sets only `secureTextEntry`, so the toggle must not interfere with the platform password manager, and any `autoComplete` / `textContentType` added must match the mode (`current-password` vs `new-password`)
- [x] Keep the existing `accessibilityLabel` of the password input, the inline `AuthFeedback` error layout and the `errors.password` border color behavior

### Accessibility and copy

- [x] Give the control `accessibilityRole="button"` and an actionable label from the auth namespace that reflects the next action (show password / hide password), not just an icon name
- [x] Expose an accessible state on the control (for example `accessibilityState={{ selected: visible }}` or `expanded`) so a screen reader reports whether the password is visible
- [x] Add the new strings to `features/auth/locales/es.json` and `features/auth/locales/en.json` with full parity; no hardcoded visible or accessibility string

### Scope and structure

- [x] No change to validation, the auth service, Firebase calls, submission, money rules or Firestore data
- [x] No new dependency: reuse `@expo/vector-icons` / `Ionicons`
- [x] Respect the 150-line soft limit and one component per file: if `login-fields.tsx` would exceed it, extract the control into its own component in `features/auth/components/` with its `Props` interface
- [x] Keep `features/account-deletion/components/account-deletion-reauth.tsx` out of scope; note the follow-up so the affordance can be shared later

## Acceptance Criteria

- [x] The password is hidden by default in both sign-in and sign-up, and the eye control is visible inside the field in both modes
- [x] Tapping the control shows the typed password, tapping again hides it, and the icon matches the current state
- [x] Switching between sign-in and sign-up, and completing a submit, returns the field to hidden
- [x] The typed password never overlaps the icon, including a long password in a narrow layout
- [x] Tapping the control keeps the keyboard open, keeps the input focused and does not submit the form
- [x] Screen reader announces the control as a button with a localized label for the action and its state, and the password field keeps its own label
- [x] The control and the icon are legible in light and dark mode with no hardcoded color
- [x] Spanish and English copy is at parity and `npm run check:copy` reports no hardcoded visible string
- [x] `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy` pass
- [x] No validation, service, Firebase or data behavior changed, and no dependency was added

## Implemented

### Field and control
- `features/auth/components/login-fields.tsx` (135 lines) wraps the password `TextInput` in a `View` styled `passwordField` and renders the control inside it: an absolutely positioned 44x44 `Pressable` over the 48-high input, with `hitSlop={8}` and a 20 px `Ionicons` icon, so the icon stays small while the touch area meets the 44x44 guideline.
- The control owns a local `passwordVisible` state, hidden on every mount. `useLayoutEffect` resets it when `isRegister` flips, so switching between sign-in and sign-up never paints a frame with the password revealed; a successful submit replaces the login route and unmounts the fields, which is the implicit reset on the next visit. `secureTextEntry={!passwordVisible}` is the only behaviour switch.
- Hidden shows `eye-outline` in `theme.muted`; visible shows `eye-off-outline` in `theme.text`. The icon is `accessible={false}` and the pressable carries `accessibilityRole="button"`, the next-action label (`login.showPassword` / `login.hidePassword`) and `accessibilityState={{ selected: passwordVisible }}`.
- `onPress` only flips the local state: it does not call `blur()` or `Keyboard.dismiss()`, does not submit the form and does not touch validation. The password input keeps its `accessibilityLabel`, the `errors.password` border and the `AuthFeedback` row below the field.

### Styles and copy
- `features/auth/styles/login.styles.ts` adds `passwordField`, `passwordInput` (`paddingRight: 48`, so long text scrolls under the icon), `passwordToggle` (absolute, 44x44, centered) and `passwordTogglePressed` (opacity 0.6). The base `input` keeps `height: 48` and `borderRadius: 8`, and the name and email fields are untouched.
- `features/auth/locales/es.json` and `en.json` add `login.showPassword` / `login.hidePassword` at parity; no visible or accessibility string is hardcoded.

### Scope
- No `autoComplete` / `textContentType` was added, so autofill behaves exactly as before; no dependency, validation, service, Firebase call, money rule or Firestore document changed.
- `features/account-deletion/components/account-deletion-reauth.tsx` stays out of scope; sharing the affordance with that second secure field is a follow-up.
- There is no component-render test (`@testing-library/react-native` is not installed), so the visibility state is verified manually and the four commands are the automated gate.

### Verification
- `npx tsc --noEmit` and `npx expo lint` clean; `npx jest` **547 suites / 3778 tests**; `npm run check:copy` **417 TSX**. Coverage was not run, so no coverage figure is claimed.
- Reviewer pass: `approve with nits`. The `useLayoutEffect` reset was applied; the remaining nits were accepted (`selected` instead of `checked`, no `accessibilityHint`, 2 px of `hitSlop` over the inline error text, duplicated pressed opacity).
- Manual validation confirmed by the owner on 06/12/2026: hidden by default in both modes, show/hide with the matching icon, long password without overlap, focus/keyboard/caret preserved when tapping the eye, inline error and red border intact, light/dark, VoiceOver/TalkBack and es/en, including a visual check in the iPhone 17 simulator (iOS 26.5).
- Decision record: [session-notes/2026-12-06-login-password-visibility-toggle.md](../development-notes/session-notes/2026-12-06-login-password-visibility-toggle.md).

## Technical Notes

- **Where it goes.** `login-fields.tsx` renders the password `TextInput` inside a `View` styled `fieldGroup` (width 100%, `maxWidth: 340`, gap 4) with the `input` style (height 48, `paddingHorizontal: 16`, `borderRadius: 8`) and `AuthFeedback` below. The control belongs in an absolutely positioned or flex-wrapper layer around the input, inside that group, so the error text keeps its place.
- **One toggle, two modes.** The sign-in and sign-up flows share `LoginFields`; only the name field and the terms block depend on `isRegister`. A component-local `visible` state covers both, but that state survives the mode switch because the component stays mounted, so reset it explicitly on `isRegister` change (and after a successful submit) instead of relying on a remount.
- **Focus and keyboard.** A `Pressable` inside the field can steal focus from the `TextInput`. Keep the input mounted and avoid `Keyboard.dismiss()`; verify the caret and the keyboard stay put on both platforms.
- **Icon set.** `Ionicons` from `@expo/vector-icons` (v15, already a dependency) is the established icon source (for example `shared/components/organisms/detail-header.tsx`). Use `eye-outline` and `eye-off-outline`; do not add an icon library.
- **Theme.** `useFormTheme()` in `shared/hooks/use-form-theme.ts` already provides `surface`, `border`, `text`, `muted` and `danger`, and the field reads them. Colors stay inline from the theme object; geometry stays in `login.styles.ts` as base + variant, never a raw hex value in the component.
- **Copy.** The auth namespace is `features/auth/locales/{es,en}.json` (`login.passwordPlaceholder`, `login.passwordLabel`, ...). New keys follow that shape and both locales are updated in the same change; `npm run check:copy` enforces the rule.
- **Autofill.** The password input sets `secureTextEntry` and an `accessibilityLabel` today, with no `autoComplete` / `textContentType`. Toggling `secureTextEntry` must not confuse the password manager; if the field gains those props, they must follow the mode (`current-password` for sign-in, `new-password` for sign-up).
- **Testing limit.** The repo has no `@testing-library/react-native`, so this presentational state has no component-render test. Verification is manual (both modes, both themes, screen reader) plus the four commands; do not claim unit tests for the visibility state.
- **Out of scope.** The reauthentication password field in `features/account-deletion/components/account-deletion-reauth.tsx` (TICKET-081), a password strength meter, a reveal timeout and any change to password validation.

## Validation Plan

- Sign in with a correct and an incorrect password: confirm the password is hidden on mount, the eye control reveals and hides it, and the wrong-password error still renders inline and borders the field in red.
- Long password in a narrow screen: confirm the text scrolls under the icon's padding with no overlap, and the caret stays visible while typing.
- Toggle visibility with the keyboard open on iOS and Android: confirm focus, keyboard and caret are preserved and tapping does not submit.
- Switch to sign-up, type a password, switch back to sign-in and confirm the field is hidden again; sign in successfully and confirm the next mount starts hidden.
- Check the control in light and dark mode and with a screen reader (VoiceOver / TalkBack): label reads show/hide password, role is button, state is announced, and the password field keeps its label.
- Review Spanish and English copy, then run `npx tsc --noEmit`, `npx expo lint`, `npx jest` and `npm run check:copy`.
- If `login-fields.tsx` was split, confirm the extracted component stays under the 150-line soft limit and owns its `Props` interface.

## Dependencies

- TICKET-020 inline auth errors (the field, `AuthFeedback` and the error border the toggle must not disturb)
- TICKET-031 per-feature translation namespaces and `npm run check:copy`
- TICKET-081 reauthentication password field (the second secure input, kept out of scope here)
- TICKET-074 integral visual redesign and UX alignment (the final field styling must not conflict with this control)
