import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

import { useAuth } from "@/hooks/use-auth";
import { useAppLanguage } from "@/shared/hooks/use-app-language";
import { useNetworkStatus } from "@/shared/hooks/use-network-status";

import { configurePushRuntime } from "../lib/push-runtime";
import { getDeviceTokensService } from "../services/device-tokens.factory";
import { resolveExpoProjectId } from "../utils/device-token";
import {
  resolvePushPlatform,
  type PushPermissionState,
} from "../utils/push-permission";

export interface UsePushRegistrationOptions {
  /** The OS state owned by `usePushPermission`. */
  permission: PushPermissionState;
}

/**
 * `getExpoPushTokenAsync` can emit another token event; without a guard the
 * listener re-registers immediately and writes Firestore every few seconds.
 * A successful or failed sync also pauses the listener retries for a while.
 */
const TOKEN_SYNC_COOLDOWN_MS = 5 * 60 * 1000;

/**
 * Device-token registration of TICKET-052. It runs only for a signed-in user on
 * a physical device with the permission granted and an EAS project id, configures
 * the runtime once, then registers on start and re-registers when the OS rotates
 * the token. Every failure is silent: pushes are an addition, never a blocker.
 */
export function usePushRegistration({
  permission,
}: UsePushRegistrationOptions): void {
  const { user } = useAuth();
  const { language } = useAppLanguage();
  const { isOffline } = useNetworkStatus();
  const { t } = useTranslation("notifications");
  const channelName = t("push.channel.name");
  const uid = user?.uid;
  const syncingRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  useEffect(() => {
    // A first launch without network must register as soon as it comes back,
    // not only on the next app start.
    const projectId = resolveExpoProjectId();
    const platform = resolvePushPlatform(Platform.OS);

    if (__DEV__) {
      console.log("[push] registration check", {
        uid,
        permission,
        isOffline,
        projectId,
        platform,
        isDevice: Device.isDevice,
      });
    }

    if (!uid || permission !== "granted" || isOffline) return;
    if (!projectId || !platform || !Device.isDevice) return;

    const ownerUid = uid;
    const expoProjectId = projectId;
    const devicePlatform = platform;
    const locale = language;
    const service = getDeviceTokensService();

    configurePushRuntime({ channelName });

    async function syncToken(force = false) {
      if (syncingRef.current) return;
      if (
        !force &&
        Date.now() - lastSyncAtRef.current < TOKEN_SYNC_COOLDOWN_MS
      ) {
        return;
      }

      syncingRef.current = true;

      try {
        const { data } = await Notifications.getExpoPushTokenAsync({
          projectId: expoProjectId,
        });

        await service.register({
          uid: ownerUid,
          token: data,
          platform: devicePlatform,
          locale,
          now: new Date().toISOString(),
        });

        if (__DEV__) {
          console.log("[push] token registered", {
            uid: ownerUid,
            platform: devicePlatform,
          });
        }
      } catch (error) {
        if (__DEV__) {
          console.warn("[push] token registration failed", error);
        }
        // Offline, missing native credentials or a denied OS call: the inbox
        // keeps working and the next start retries.
      } finally {
        lastSyncAtRef.current = Date.now();
        syncingRef.current = false;
      }
    }

    void syncToken(true);

    // The listener delivers the native APNs/FCM token, not the Expo token, so
    // the refresh goes through `getExpoPushTokenAsync` again.
    const subscription = Notifications.addPushTokenListener(() => {
      void syncToken();
    });

    return () => subscription.remove();
  }, [channelName, isOffline, language, permission, uid]);
}
