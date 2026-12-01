import type {
  AppNotification,
  NotificationType,
} from "../types/notification.types";
import { isNotificationType } from "./notifications.utils";

/**
 * Shape of the Expo push `data` object, already validated. It carries the same
 * ids, amount and currency the inbox document has: no sentence, no name and no
 * note ever travels through the push payload.
 */
export interface ParsedPushNotificationData {
  notificationId: string;
  type: NotificationType;
  /** Recipient uid; null on a legacy/manual push that does not carry it. */
  userId: string | null;
  payload: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates the `data` object of a received push. Returns `null` when any piece
 * is missing or malformed, so the tap handler can ignore it instead of opening
 * an unknown target or crashing on a partial payload.
 */
export function parsePushNotificationData(
  data: unknown,
): ParsedPushNotificationData | null {
  if (!isRecord(data)) return null;

  const notificationId =
    typeof data.notificationId === "string" ? data.notificationId.trim() : "";
  if (notificationId.length === 0) return null;

  if (!isNotificationType(data.type)) return null;

  const payload = data.payload;
  if (!isRecord(payload)) return null;

  const userId =
    typeof data.userId === "string" && data.userId.trim().length > 0
      ? data.userId.trim()
      : null;

  return { notificationId, type: data.type, userId, payload };
}

/**
 * Minimal `AppNotification` used to reuse `resolveNotificationTarget` on a push
 * tap without reading the inbox: the payload itself decides the target. The
 * stamps are empty because a push carries no inbox state.
 */
export function buildPushAppNotification(
  parsed: ParsedPushNotificationData,
): AppNotification {
  return {
    id: parsed.notificationId,
    dedupeKey: parsed.notificationId,
    userId: parsed.userId ?? "",
    type: parsed.type,
    payload: parsed.payload,
    createdAt: "",
    seenAt: null,
    readAt: null,
  };
}
