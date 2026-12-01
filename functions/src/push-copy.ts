/**
 * Push copy of the background/closed app. It lives in the function bundle
 * because the Cloud Function cannot import the app's translation namespace, so
 * the same keys must stay in sync with `features/notifications/locales`.
 *
 * Hard rule: no names, no concept and no note ever reach a push body. The
 * payload carries ids, amount and currency only, and the body is built from
 * `type` plus the formatted amount, so the lock screen stays PII-free.
 */
export type PushLocale = "es" | "en";

/** Amount-less copy or a builder that interpolates the formatted amount. */
type PushCopy = string | ((amount: string) => string);

const FALLBACK_COPY: Record<PushLocale, string> = {
  es: "Tienes una nueva notificación.",
  en: "You have a new notification.",
};

const PUSH_COPY: Record<string, Record<PushLocale, PushCopy>> = {
  "settlement-created": {
    es: (amount) => `Se ha registrado una liquidación de ${amount}.`,
    en: (amount) => `A settlement of ${amount} was recorded.`,
  },
  "settlement-updated": {
    es: (amount) => `Se ha actualizado una liquidación de ${amount}.`,
    en: (amount) => `A settlement of ${amount} was updated.`,
  },
  "settlement-deleted": {
    es: (amount) => `Se ha eliminado una liquidación de ${amount}.`,
    en: (amount) => `A settlement of ${amount} was deleted.`,
  },
  "group-settlement": {
    es: (amount) => `Se ha registrado una liquidación de grupo de ${amount}.`,
    en: (amount) => `A group settlement of ${amount} was recorded.`,
  },
  "group-expense": {
    es: (amount) => `Nuevo gasto en un grupo: ${amount}`,
    en: (amount) => `New group expense: ${amount}`,
  },
  "group-invite": {
    es: "Te invitaron a unirte a un grupo.",
    en: "You were invited to join a group.",
  },
  "group-join-request": {
    es: "Alguien quiere unirse a tu grupo.",
    en: "Someone wants to join your group.",
  },
  "group-join-accepted": {
    es: "Tu solicitud para unirte a un grupo fue aceptada.",
    en: "Your request to join a group was accepted.",
  },
  "group-join-rejected": {
    es: "Tu solicitud para unirte a un grupo fue rechazada.",
    en: "Your request to join a group was rejected.",
  },
  "friend-request": {
    es: "Tienes una nueva solicitud de amistad.",
    en: "You have a new friend request.",
  },
  "friend-request-accepted": {
    es: "Aceptaron tu solicitud de amistad.",
    en: "Your friend request was accepted.",
  },
};

const DEFAULT_CURRENCY = "EUR";
const CURRENCY_PATTERN = /^[A-Z]{3}$/;

/**
 * Formats integer cents with `Intl.NumberFormat`. Amounts are integers, so the
 * division is exact enough for the formatter, which rounds to two decimals.
 * An unknown currency falls back to the project default instead of failing.
 */
export function formatPushAmount(
  cents: unknown,
  currency: unknown,
  locale: PushLocale,
): string | null {
  if (typeof cents !== "number" || !Number.isFinite(cents) || cents <= 0) {
    return null;
  }

  const code =
    typeof currency === "string" && CURRENCY_PATTERN.test(currency)
      ? currency
      : DEFAULT_CURRENCY;
  // `cents` is an integer from the stored payload; Intl rounds the display.
  const value = cents / 100;

  try {
    return new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${code}`;
  }
}

/**
 * Body for one event. A type without copy falls back to a generic line, and a
 * type that needs an amount but has none also falls back: never renders
 * "undefined" on a lock screen.
 */
export function buildPushBody(
  type: unknown,
  payload: Record<string, unknown>,
  locale: PushLocale,
): string {
  const copy = typeof type === "string" ? PUSH_COPY[type] : undefined;
  if (!copy) return FALLBACK_COPY[locale];

  const entry = copy[locale];
  if (typeof entry === "string") return entry;

  const amount = formatPushAmount(payload.amountCents, payload.currency, locale);
  return amount ? entry(amount) : FALLBACK_COPY[locale];
}
