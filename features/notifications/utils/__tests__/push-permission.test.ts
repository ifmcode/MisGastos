import { describe, expect, it } from "@jest/globals";

import {
  resolvePushPermissionAction,
  resolvePushPermissionState,
  resolvePushPlatform,
  shouldPromptPushPermission,
  type PushPermissionState,
  type ResolvePushPermissionStateInput,
} from "../push-permission";

const base: ResolvePushPermissionStateInput = {
  status: "undetermined",
  canAskAgain: true,
  projectId: "project-1",
  isDevice: true,
  platform: "ios",
};

function withInput(
  overrides: Partial<ResolvePushPermissionStateInput>,
): ResolvePushPermissionStateInput {
  return { ...base, ...overrides };
}

function prompt(
  state: PushPermissionState,
  canAskAgain?: boolean,
  dismissed = false,
): boolean {
  return shouldPromptPushPermission({ state, canAskAgain, dismissed });
}

describe("resolvePushPermissionState", () => {
  it("maps each OS status", () => {
    expect(resolvePushPermissionState(withInput({ status: "granted" }))).toBe(
      "granted",
    );
    expect(resolvePushPermissionState(withInput({ status: "denied" }))).toBe(
      "denied",
    );
    expect(
      resolvePushPermissionState(withInput({ status: "undetermined" })),
    ).toBe("undetermined");
    expect(resolvePushPermissionState(withInput({ status: null }))).toBe(
      "undetermined",
    );
    expect(resolvePushPermissionState(withInput({ status: "other" }))).toBe(
      "undetermined",
    );
  });

  it("treats an undetermined permission the OS will not ask for as denied", () => {
    expect(
      resolvePushPermissionState(
        withInput({ status: "undetermined", canAskAgain: false }),
      ),
    ).toBe("denied");
    expect(
      resolvePushPermissionState(withInput({ status: null, canAskAgain: false })),
    ).toBe("denied");
  });

  it("is unavailable without a project id", () => {
    expect(
      resolvePushPermissionState(withInput({ projectId: null, status: "granted" })),
    ).toBe("unavailable");
    expect(
      resolvePushPermissionState(withInput({ projectId: "", status: "granted" })),
    ).toBe("unavailable");
  });

  it("is unavailable on web", () => {
    expect(
      resolvePushPermissionState(withInput({ platform: "web", status: "granted" })),
    ).toBe("unavailable");
  });

  it("is unavailable on a simulator or without device information", () => {
    expect(
      resolvePushPermissionState(withInput({ isDevice: false, status: "granted" })),
    ).toBe("unavailable");
  });
});

describe("shouldPromptPushPermission", () => {
  it("prompts while undetermined and not dismissed", () => {
    expect(prompt("undetermined", true)).toBe(true);
    expect(prompt("undetermined", false)).toBe(true);
  });

  it("prompts a denial only while the OS can ask again", () => {
    expect(prompt("denied", true)).toBe(true);
    expect(prompt("denied", false)).toBe(false);
    // Missing `canAskAgain` defaults to `false`: no dialog is promised.
    expect(prompt("denied")).toBe(false);
  });

  it("never prompts when the state is already decided", () => {
    expect(prompt("granted", true)).toBe(false);
    expect(prompt("unavailable", false)).toBe(false);
  });

  it("never prompts twice", () => {
    expect(prompt("undetermined", true, true)).toBe(false);
    expect(prompt("denied", true, true)).toBe(false);
  });
});

describe("resolvePushPermissionAction", () => {
  it("asks the OS while undetermined, whatever the prompt flag says", () => {
    expect(resolvePushPermissionAction("undetermined")).toBe("request");
    expect(resolvePushPermissionAction("undetermined", true)).toBe("request");
  });

  it("asks the OS again for a denial the system would still prompt", () => {
    expect(resolvePushPermissionAction("denied", true)).toBe("request");
  });

  it("opens the system settings for a denial the system will not prompt", () => {
    expect(resolvePushPermissionAction("denied", false)).toBe("open-settings");
    // Default `canAskAgain` is `false`: a bare denial goes to the system screen.
    expect(resolvePushPermissionAction("denied")).toBe("open-settings");
  });

  it("opens the system settings when already granted", () => {
    expect(resolvePushPermissionAction("granted")).toBe("open-settings");
    expect(resolvePushPermissionAction("granted", true)).toBe("open-settings");
  });

  it("offers no action when push is unavailable", () => {
    expect(resolvePushPermissionAction("unavailable")).toBe("none");
    expect(resolvePushPermissionAction("unavailable", true)).toBe("none");
  });
});

describe("resolvePushPlatform", () => {
  it("accepts the two supported OS families", () => {
    expect(resolvePushPlatform("ios")).toBe("ios");
    expect(resolvePushPlatform("android")).toBe("android");
  });

  it("rejects web and unknown platforms", () => {
    expect(resolvePushPlatform("web")).toBeNull();
    expect(resolvePushPlatform("macos")).toBeNull();
    expect(resolvePushPlatform(null)).toBeNull();
    expect(resolvePushPlatform(undefined)).toBeNull();
  });
});
