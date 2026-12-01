import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { lightThemeTokens } from "@/shared/constants/theme-tokens";

import { resolvePushPlatform } from "../utils/push-permission";

export interface ConfigurePushRuntimeOptions {
  /** Translated Android channel name (`push.channel.name`). */
  channelName: string;
}

let handlerConfigured = false;
let configuredChannelName: string | null = null;

/**
 * One-time push runtime of TICKET-052. The foreground handler never presents a
 * notification: while the app is open the in-app banner (TICKET-047) is the only
 * presentation, so one event is never shown twice. Android additionally needs a
 * high-importance channel with sound; iOS presentation comes from the Expo push
 * payload and the permission request.
 */
export function configurePushRuntime({
  channelName,
}: ConfigurePushRuntimeOptions): void {
  if (Platform.OS === "web") return;

  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: false,
        shouldShowList: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
  }

  // The channel is recreated only when the language changes its name.
  if (resolvePushPlatform(Platform.OS) !== "android") return;
  if (configuredChannelName === channelName) return;

  configuredChannelName = channelName;

  void Notifications.setNotificationChannelAsync("default", {
    name: channelName,
    importance: Notifications.AndroidImportance.MAX,
    // Omit `sound`: Expo treats any string (including "default") as a custom
    // file name and logs an error when it is not bundled. Omitting it uses the
    // system default sound.
    vibrationPattern: [0, 250, 250, 250],
    lightColor: lightThemeTokens.primary,
  }).catch(() => undefined);
}
