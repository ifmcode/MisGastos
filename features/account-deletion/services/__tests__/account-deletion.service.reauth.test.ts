import { describe, expect, it } from "@jest/globals";

import { createAccountDeletionHarness } from "./account-deletion.harness";

function firebaseError(code: string): Error {
  return Object.assign(new Error(code), { code });
}

describe("AccountDeletionService.deleteAccount reauthentication", () => {
  it("rejects a blank password before calling Firebase", async () => {
    const harness = createAccountDeletionHarness();

    await expect(
      harness.service.deleteAccount({ method: "password", password: "   " }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });
    await expect(
      harness.service.deleteAccount({
        method: "password",
        password: 42 as unknown as string,
      }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });
    expect(harness.calls).not.toContain("auth.reauthenticateWithPassword");
  });

  it("passes the password to the auth port without trimming it", async () => {
    const harness = createAccountDeletionHarness();
    const passwords: string[] = [];
    harness.auth.reauthenticateWithPassword = async (password) => {
      passwords.push(password);
      harness.calls.push("auth.reauthenticateWithPassword");
    };

    await harness.service.deleteAccount({
      method: "password",
      password: " secret ",
    });

    expect(passwords).toEqual([" secret "]);
  });

  it.each([
    "auth/wrong-password",
    "auth/invalid-credential",
    "auth/invalid-login-credentials",
  ])("maps %s to INVALID_PASSWORD", async (code) => {
    const harness = createAccountDeletionHarness();
    const cause = firebaseError(code);
    harness.auth.failures.set("reauthenticateWithPassword", cause);

    await expect(
      harness.service.deleteAccount({ method: "password", password: "secret" }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD", cause });
  });

  it.each([
    "popup-closed-by-user",
    "cancelled-popup-request",
    "auth/cancelled",
    "OperationCanceled",
  ])("maps %s to REAUTH_CANCELLED", async (code) => {
    const harness = createAccountDeletionHarness();
    harness.auth.failures.set("reauthenticateWithGoogle", firebaseError(code));

    await expect(
      harness.service.deleteAccount({ method: "google" }),
    ).rejects.toMatchObject({ code: "REAUTH_CANCELLED" });
  });

  it("maps requires-recent-login to REAUTH_REQUIRED", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.failures.set(
      "reauthenticateWithGoogle",
      firebaseError("auth/requires-recent-login"),
    );

    await expect(
      harness.service.deleteAccount({ method: "google" }),
    ).rejects.toMatchObject({ code: "REAUTH_REQUIRED" });
  });

  it("maps a provider SIGN_IN_REQUIRED to SIGN_IN_REQUIRED", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.failures.set(
      "reauthenticateWithGoogle",
      firebaseError("SIGN_IN_REQUIRED"),
    );

    await expect(
      harness.service.deleteAccount({ method: "google" }),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
  });

  it("maps any other failure to REAUTH_FAILED and keeps the cause", async () => {
    const harness = createAccountDeletionHarness();
    const cause = new Error("network");
    harness.auth.failures.set("reauthenticateWithGoogle", cause);

    await expect(
      harness.service.deleteAccount({ method: "google" }),
    ).rejects.toMatchObject({
      code: "REAUTH_FAILED",
      step: "reauthenticate",
      cause,
    });
  });

  it("maps a non-object rejection to REAUTH_FAILED", async () => {
    const harness = createAccountDeletionHarness();
    harness.auth.failures.set("reauthenticateWithGoogle", "boom");

    await expect(
      harness.service.deleteAccount({ method: "google" }),
    ).rejects.toMatchObject({ code: "REAUTH_FAILED" });
  });
});
