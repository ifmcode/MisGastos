import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";

import {
  readPushPermissionState,
  requestPushPermissionState,
  type PushPermissionSnapshot,
} from "../lib/push-permission-native";
import { type PushPermissionState } from "../utils/push-permission";

export interface PushPermissionController {
  state: PushPermissionState;
  /**
   * Whether the OS would still show its prompt. `false` whenever push is
   * unavailable or the read failed, so the UI points to the system settings
   * instead of promising a dialog that will not appear.
   */
  canAskAgain: boolean;
  /** A permission read or request is in flight. */
  busy: boolean;
  requestPermission: () => Promise<PushPermissionState>;
  openSettings: () => void;
  refresh: () => void;
}

const UNAVAILABLE: PushPermissionSnapshot = {
  state: "unavailable",
  canAskAgain: false,
};

/**
 * Read/write access to the OS push permission. Registration is not its job: the
 * token only matters once a signed-in user exists, which
 * `use-push-registration` owns. Foreground refreshes keep Settings and the
 * prompt in sync after the user leaves to the system settings.
 */
export function usePushPermission(): PushPermissionController {
  const [state, setState] = useState<PushPermissionState>("undetermined");
  const [canAskAgain, setCanAskAgain] = useState(false);
  const [busy, setBusy] = useState(true);

  const applySnapshot = useCallback((snapshot: PushPermissionSnapshot) => {
    setState(snapshot.state);
    setCanAskAgain(snapshot.canAskAgain);
  }, []);

  const refresh = useCallback(() => {
    // Busy while the read runs: a stale `undetermined` must not flash the
    // explained prompt while the real state is on its way.
    setBusy(true);
    void readPushPermissionState()
      .then(applySnapshot, () => applySnapshot(UNAVAILABLE))
      .finally(() => setBusy(false));
  }, [applySnapshot]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") refresh();
    });

    return () => subscription.remove();
  }, [refresh]);

  const requestPermission = useCallback(async () => {
    setBusy(true);
    try {
      const snapshot = await requestPushPermissionState();
      applySnapshot(snapshot);
      return snapshot.state;
    } finally {
      setBusy(false);
    }
  }, [applySnapshot]);

  const openSettings = useCallback(() => {
    void Linking.openSettings().catch(() => undefined);
  }, []);

  return {
    state,
    canAskAgain,
    busy,
    requestPermission,
    openSettings,
    refresh,
  };
}
