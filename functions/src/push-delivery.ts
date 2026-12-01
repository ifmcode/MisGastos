import type { Firestore } from "firebase-admin/firestore";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "firebase-functions/logger";

import { sendExpoPushBatch } from "./expo-push";
import {
  claimDelivery,
  markDeliveryFailed,
  markDeliverySent,
  PUSH_DELIVERIES_COLLECTION,
} from "./push-marker";
import { buildExpoPushMessage, selectActiveTokens } from "./push-message";

export const DEVICE_TOKENS_COLLECTION = "deviceTokens";

export interface NotificationPushData {
  userId: string;
  type: string;
  payload: Record<string, unknown>;
}

/**
 * Tokens Expo reported as `DeviceNotRegistered` are dead (app uninstalled or
 * token rotated): stamping `revokedAt` stops future sends without deleting the
 * history. A missing document is ignored; the marker already recorded the send.
 */
async function revokeUnregisteredTokens(
  db: Firestore,
  uid: string,
  tokens: readonly string[],
): Promise<void> {
  if (tokens.length === 0) return;

  const at = new Date().toISOString();

  await Promise.all(
    tokens.map(async (token) => {
      try {
        await db
          .collection(DEVICE_TOKENS_COLLECTION)
          .doc(`${uid}__${token}`)
          .update({ revokedAt: at, lastSeenAt: at });
      } catch (error) {
        logger.warn("could not revoke unregistered token", { error });
      }
    }),
  );
}

/** One message per active token; `notificationId` and `type` ride in `data`. */
async function buildMessages(
  db: Firestore,
  notificationId: string,
  data: NotificationPushData,
) {
  // Owner-scoped read with the Admin SDK. Only `uid` is filtered, so no
  // composite index is needed; `revokedAt` is filtered in memory.
  const snapshot = await db
    .collection(DEVICE_TOKENS_COLLECTION)
    .where("uid", "==", data.userId)
    .get();

  return selectActiveTokens(snapshot.docs).map((token) =>
    buildExpoPushMessage({
      token: token.token,
      locale: token.locale,
      notificationId,
      type: data.type,
      recipientUid: data.userId,
      payload: data.payload,
    }),
  );
}

/**
 * Fan-out of one inbox event. The in-app notification stays the source of
 * truth: this only mirrors it to the recipient's active devices and stores the
 * outcome in the marker.
 */
export async function deliverNotificationPush(
  notificationId: string,
  data: NotificationPushData,
): Promise<void> {
  const db = getFirestore();
  const marker = db.collection(PUSH_DELIVERIES_COLLECTION).doc(notificationId);

  const claimed = await claimDelivery(db, marker, {
    notificationId,
    userId: data.userId,
    type: data.type,
  });
  if (!claimed) {
    logger.info("push delivery already handled", { notificationId });
    return;
  }

  try {
    const messages = await buildMessages(db, notificationId, data);
    const result = await sendExpoPushBatch(messages);
    await revokeUnregisteredTokens(db, data.userId, result.deviceNotRegistered);
    await markDeliverySent(marker, result.sent, result.failed);

    logger.info("push delivery finished", {
      notificationId,
      sent: result.sent,
      failed: result.failed,
    });
  } catch (error) {
    await markDeliveryFailed(marker);
    logger.error("push delivery failed", { notificationId, error });
    throw error;
  }
}
