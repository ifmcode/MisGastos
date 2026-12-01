import { buildPushBody, type PushLocale } from "./push-copy";
import { selectPushPayload } from "./push-payload";

export type { PushLocale };

/**
 * Expo Push Service message. The app title is fixed and the `data` object is a
 * superset of the inbox payload: the client resolves every visible string from
 * `type` + payload, so copy changes never need an app release.
 */
export interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  sound: "default";
  priority: "high";
  channelId: "default";
  data: Record<string, unknown>;
}

export interface ActiveDeviceToken {
  token: string;
  locale: PushLocale;
}

export interface BuildExpoPushMessageInput {
  token: string;
  locale: PushLocale;
  notificationId: string;
  type: string;
  /** Recipient uid; lets a shared device reject a push of another account. */
  recipientUid: string;
  payload: Record<string, unknown>;
}

const PUSH_TITLE = "MisGastos";
const DEFAULT_LOCALE: PushLocale = "es";

/**
 * Same accepted prefixes as the client guard (`isExpoPushToken`): the function
 * bundle cannot import the app module, so the pattern is duplicated on purpose
 * and both must change together.
 */
const EXPO_TOKEN_PATTERN =
  /^(?:ExponentPushToken|ExpoPushToken)\[[^\]\s]+\]$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExpoTokenValue(value: unknown): value is string {
  return typeof value === "string" && EXPO_TOKEN_PATTERN.test(value.trim());
}

/**
 * Active tokens of the recipient: `revokedAt == null` and a deliverable Expo
 * token. Each device document is `{ uid, token, platform, locale, ... }`, and
 * the locale picks the body language; a malformed locale degrades to Spanish.
 * Duplicate tokens are collapsed so one device never gets the push twice.
 */
export function selectActiveTokens(
  docs: readonly { data: () => unknown }[],
): ActiveDeviceToken[] {
  const tokens: ActiveDeviceToken[] = [];
  const seen = new Set<string>();

  for (const doc of docs) {
    const data = doc.data();
    if (!isRecord(data) || data.revokedAt != null) continue;
    if (!isExpoTokenValue(data.token)) continue;

    const token = data.token.trim();
    if (seen.has(token)) continue;

    seen.add(token);
    tokens.push({
      token,
      locale: data.locale === "en" ? "en" : DEFAULT_LOCALE,
    });
  }

  return tokens;
}

/** One message per active device token, localized by the stored locale. */
export function buildExpoPushMessage(
  input: BuildExpoPushMessageInput,
): ExpoPushMessage {
  return {
    to: input.token,
    title: PUSH_TITLE,
    body: buildPushBody(input.type, input.payload, input.locale),
    sound: "default",
    priority: "high",
    // Android channel configured by the client; iOS ignores it.
    channelId: "default",
    data: {
      notificationId: input.notificationId,
      type: input.type,
      // The client compares this id with the signed-in account before opening
      // a detail, so a stale token of a previous session cannot deep-link it.
      userId: input.recipientUid,
      // Nested on purpose: the client parser reads `data.payload`, and the
      // whitelist keeps names, concept and notes out of the lock screen.
      payload: selectPushPayload(input.payload),
    },
  };
}
