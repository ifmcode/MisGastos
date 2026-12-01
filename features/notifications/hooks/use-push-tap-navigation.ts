import * as Notifications from "expo-notifications";
import { useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";

import { useAuth } from "@/hooks/use-auth";

import {
  buildNotificationTargetHref,
  resolveNotificationTarget,
} from "../utils/notifications.utils";
import {
  buildPushAppNotification,
  parsePushNotificationData,
} from "../utils/push-payload";
import { useNotificationsService } from "./use-notifications-service";

const NOTIFICATIONS_HREF = "/notifications" as Href;

/**
 * Tap handler of a push. A cold start reads the last response once the auth
 * state is known, and the listener covers taps while the app is running. Both
 * paths open the same targets as the inbox, mark the row read so the foreground
 * banner never repeats it, and ignore a payload that was already handled.
 */
export function usePushTapNavigation(): void {
  const router = useRouter();
  const { user, loading } = useAuth();
  const service = useNotificationsService();
  const handledRef = useRef<string | null>(null);
  const uid = user?.uid;
  const ready = Boolean(uid) && !loading;

  const openResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const parsed = parsePushNotificationData(
        response.notification.request.content.data,
      );

      if (!parsed) {
        router.push(NOTIFICATIONS_HREF);
        return;
      }

      // A stale token of a previous session on a shared device must never
      // deep-link the current account into someone else's detail.
      if (parsed.userId !== null && parsed.userId !== uid) {
        router.push(NOTIFICATIONS_HREF);
        return;
      }

      if (handledRef.current === parsed.notificationId) return;
      handledRef.current = parsed.notificationId;

      if (uid) {
        void service
          .markRead(uid, parsed.notificationId, new Date().toISOString())
          .catch(() => undefined);
      }

      const target = resolveNotificationTarget(
        buildPushAppNotification(parsed),
      );

      router.push(
        target ? (buildNotificationTargetHref(target) as Href) : NOTIFICATIONS_HREF,
      );
    },
    [router, service, uid],
  );

  useEffect(() => {
    if (!ready || Platform.OS === "web") return;

    const subscription =
      Notifications.addNotificationResponseReceivedListener(openResponse);

    return () => subscription.remove();
  }, [openResponse, ready]);

  useEffect(() => {
    if (!ready || Platform.OS === "web") return;

    let active = true;

    void Notifications.getLastNotificationResponseAsync()
      .then(async (response) => {
        if (!active || !response) return;

        openResponse(response);

        // Cleared so a reload does not replay the same tap.
        await Notifications.clearLastNotificationResponseAsync().catch(
          () => undefined,
        );
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [openResponse, ready]);
}
