import { getApps, initializeApp } from "firebase-admin/app";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions/logger";

import { deliverNotificationPush } from "./push-delivery";

// Admin SDK singleton. Rules bypass applies: the function reads `deviceTokens`
// (client reads are denied) and writes `pushDeliveries` (client writes denied).
if (getApps().length === 0) initializeApp();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Push fan-out of one inbox event (TICKET-052). The `notifications` create is
 * the single event source: the function resolves the recipient's active tokens
 * and delivers one push per token. The trigger retries a transient delivery
 * error, bounded by the `pushDeliveries` marker (`MAX_ATTEMPTS`), so a permanent
 * failure cannot loop forever and a killed instance can reclaim a stale send.
 *
 * The payload carries ids, amount and currency only, and the actor is discarded
 * here as a second guard: the rules already forbid a notification whose
 * `userId` is the writer.
 */
export const onNotificationCreated = onDocumentCreated(
  {
    document: "notifications/{notificationId}",
    region: process.env.FUNCTIONS_REGION || "europe-west1",
    retry: true,
  },
  async (event) => {
    const snapshot = event.data;
    const notificationId = event.params.notificationId;

    if (!snapshot) {
      logger.warn("notification event without data", { notificationId });
      return;
    }

    const data: Record<string, unknown> = snapshot.data();
    const userId = typeof data.userId === "string" ? data.userId.trim() : "";
    const type = typeof data.type === "string" ? data.type : "";
    const payload = isRecord(data.payload) ? data.payload : null;

    if (userId.length === 0 || type.length === 0 || !payload) {
      logger.warn("skipping malformed notification", { notificationId });
      return;
    }

    // `friendUid` is the actor; when it equals the recipient the event was
    // caused by the recipient and must never produce a self-push.
    if (payload.friendUid === userId) {
      logger.info("skipping notification caused by the actor", {
        notificationId,
      });
      return;
    }

    await deliverNotificationPush(notificationId, { userId, type, payload });
  },
);
