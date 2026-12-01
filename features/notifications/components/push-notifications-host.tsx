import { usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/use-auth";

import { usePushPermission } from "../hooks/use-push-permission";
import { usePushRegistration } from "../hooks/use-push-registration";
import { usePushTapNavigation } from "../hooks/use-push-tap-navigation";
import {
  readPushPromptDismissed,
  savePushPromptDismissed,
} from "../lib/push-prompt-storage";
import { configurePushRuntime } from "../lib/push-runtime";
import { shouldPromptPushPermission } from "../utils/push-permission";
import { PushPermissionPrompt } from "./push-permission-prompt";

/** Auth routes that must never interrupt the sign-in flow with a prompt. */
const PROMPT_BLOCKED_PREFIXES: readonly string[] = ["/login", "/verify-email"];

function isAuthRoute(pathname: string): boolean {
  return PROMPT_BLOCKED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Root host of TICKET-052. It owns nothing visual except the one-time explained
 * prompt: registration and tap navigation run in the background, and the
 * foreground presentation stays with the in-app banner.
 */
export function PushNotificationsHost() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const { t } = useTranslation("notifications");
  const permission = usePushPermission();
  const [dismissed, setDismissed] = useState(true);
  const previousPathname = useRef(pathname);

  usePushRegistration({ permission: permission.state });
  usePushTapNavigation();

  // The handler must silence foreground pushes even before the permission or
  // the token resolve; otherwise the system banner could race the in-app one.
  useEffect(() => {
    configurePushRuntime({ channelName: t("push.channel.name") });
  }, [t]);

  useEffect(() => {
    let active = true;

    void readPushPromptDismissed().then((value) => {
      if (active) setDismissed(value);
    });

    return () => {
      active = false;
    };
  }, []);

  // Settings owns a second permission instance: only leaving or entering that
  // tab can change the state behind this prompt's back, so refresh then instead
  // of paying a native permission read on every navigation.
  useEffect(() => {
    const leftSettings = previousPathname.current.endsWith("/settings");
    const enteredSettings = pathname.endsWith("/settings");

    previousPathname.current = pathname;
    if (leftSettings || enteredSettings) {
      permission.refresh();
      // Settings may have just requested the permission; re-read the one-shot
      // dismissal so the explained prompt does not reappear on the way back.
      void readPushPromptDismissed().then(setDismissed);
    }
  }, [pathname, permission.refresh]);

  function confirm() {
    // The explained prompt is one-shot: asking the OS (even if the user backs
    // out of the system dialog) must not reopen it on the next render.
    setDismissed(true);
    void savePushPromptDismissed();
    void permission.requestPermission();
  }

  function cancel() {
    setDismissed(true);
    void savePushPromptDismissed();
  }

  const visible =
    Boolean(user) &&
    !loading &&
    !permission.busy &&
    !isAuthRoute(pathname) &&
    shouldPromptPushPermission({
      state: permission.state,
      canAskAgain: permission.canAskAgain,
      dismissed,
    });

  return (
    <PushPermissionPrompt
      visible={visible}
      onConfirm={confirm}
      onCancel={cancel}
    />
  );
}
