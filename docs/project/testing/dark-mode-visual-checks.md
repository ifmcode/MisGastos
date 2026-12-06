# Dark Mode Visual Checks

> Ticket: TICKET-014 - Dark Mode Polish  
> Date: 09/11/2026  
> Environment: Expo web (`npx expo start --web --port 8081`), Chromium, 1280x720 viewport

## Screenshots

Saved in `docs/project/testing/visual-checks/`:

| Screen | Light | Dark |
|---|---|---|
| Login | `login-light.png` | `login-dark.png` |
| Settings | `settings-light.png` | `settings-dark.png` |
| Dashboard | n/a (empty/loading state) | `dashboard-dark.png` |
| Wallets | n/a (empty/loading state) | `wallets-dark.png` |
| Transactions | n/a (empty/loading state) | `transactions-dark.png` |
| Categories | n/a (empty/loading state) | `categories-dark.png` |

Authenticated routes were opened with a temporary local-only mock auth flag
(`misgastos.dev.mockUser`) to reach Settings and the tab screens without
production credentials. The flag and the mock provider were removed before the
final verification.

## Computed style checks

Login, light preference (`misgastos.theme.preference = "light"`):

- Screen background: `#FFFFFF`
- Inputs: background `#FFFFFF`, text `#11181C`, border `#DCE6E9`
- Primary button: `#0A7EA4` with white text

Login, dark preference (`misgastos.theme.preference = "dark"`):

- Screen background: `#151718`
- Inputs: background `#1C2225`, text `#ECEDEE`, border `#2B3438`
- No white input or card surfaces

Settings toggle:

- Light: switch off, helper text `Desactivado`, background `#FFFFFF`
- Dark: switch on, helper text `Activado`, background `#151718`
- The switch updates the whole app immediately and writes `dark`/`light` to
  `misgastos.theme.preference`

Authenticated tab screens in dark mode:

- Dashboard, Wallets, Transactions and Categories all render with `#151718`
  screen backgrounds and `#ECEDEE` body text.
- Error/empty/loading states use the same dark background and do not render
  white cards.
- Error icons and banners use the dark danger tokens (`#EF5350` /
  `rgba(198, 40, 40, 0.18)` / `#FFB4B4`).

## Code audit coverage

The following flows use `useFormTheme` or `useThemeColor` for every surface,
text, border and placeholder token:

- Login and verify-email screens
- Wallet, category, transaction and transfer forms
- Transaction filters and date pickers/calendars
- Confirm dialog and form error banners
- Dashboard summaries, wallet cards, category cards, transaction/transfer items
- Settings menu, theme toggle and logout action

## Result

- [x] Login screen readable in both themes
- [x] Settings toggle switches the app immediately
- [x] Theme preference persists across reloads
- [x] No white card or dark-text-on-dark-background issue found in the checked screens
- [x] Forms, filters, calendars and modals audited against the shared theme tokens

## Wallet transfer entry audit (12/11/2026)

> Ticket: TICKET-032 - Move the transfer action to the wallets tab

- The **Transferir** / **Historial de transferencias** row above the wallet list
  takes the secondary border, surface and text from `useFormTheme`
  (`theme.border`, `theme.surface`, `theme.text`) and the primary fill from the
  brand `walletsPalette.primary` token already validated in dark mode. No screen
  surface or text color is hardcoded.
- Accessibility labels are set on both buttons (`Nueva transferencia` and
  `Ver historial de transferencias`).
- The row and the shared `TransferFormModal` render on web; the web bundle was
  verified with `npx expo export --platform web`.

## Social pending requests header icon (22/11/2026)

> Ticket: TICKET-067 - Social pending requests as a top-right header icon with a badge

- The Social header icon and the dashboard bell now share
  `shared/components/molecules/icon-badge-button.tsx`: the icon takes `theme.text` and
  the badge `theme.danger` (`#C62828` light, `#EF5350` dark) with `theme.onPrimary`
  (`#FFFFFF`) text, so both screens use theme tokens only and no hardcoded colour.
- **Manual pass pending:** side-by-side comparison of the Social icon and the dashboard
  bell in light and dark mode, the badge with 0, 1 and more than 99 pending items, and
  the header with a two-line subtitle on a narrow screen.
- Known limitation carried over from the bell: white 11px text on `theme.danger` is fine
  in light mode but falls under WCAG AA in dark mode (`#EF5350`). Fixing it needs a
  dedicated badge-text token and is out of TICKET-067 scope, which only converges the
  two badges.

## Login password visibility toggle (06/12/2026)

> Ticket: TICKET-086 - Login password visibility toggle

- The eye control inside the password field takes its colour from the shared form
  tokens: `theme.muted` while the password is hidden (`eye-outline`) and `theme.text`
  once it is visible (`eye-off-outline`). No raw hex value is used in the component, so
  the icon follows the light and dark palettes automatically.
- The input background, text, placeholder and border are unchanged and keep the
  values in the tables above (`#FFFFFF` / `#11181C` / `#DCE6E9` in light,
  `#1C2225` / `#ECEDEE` / `#2B3438` in dark), including the `theme.danger` border of an
  inline password error.
- `paddingRight: 48` on the password input keeps long text clear of the icon in both
  themes, and the pressed state only lowers the opacity of the button.
- Manual validation confirmed by the owner on 06/12/2026 in light and dark mode with a
  screen reader (VoiceOver/TalkBack): label, role and state are announced and the icon
  stays legible against the input surface in both themes. No new screenshots were
  captured for this check.

