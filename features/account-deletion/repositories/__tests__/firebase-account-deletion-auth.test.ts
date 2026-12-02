import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockAuth: { currentUser: unknown } = { currentUser: null };
const mockEmailCredential = jest.fn<(email: string, password: string) => unknown>();
const mockGoogleCredential = jest.fn<(idToken: string) => unknown>();
const mockReauthenticate = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockDeleteUser = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockRequestGoogleIdToken = jest.fn<() => Promise<string>>();

jest.mock("@/lib/firebase", () => ({ auth: mockAuth }));
jest.mock("firebase/auth", () => ({
  EmailAuthProvider: { credential: (...args: [string, string]) => mockEmailCredential(...args) },
  GoogleAuthProvider: { credential: (idToken: string) => mockGoogleCredential(idToken) },
  reauthenticateWithCredential: (...args: unknown[]) =>
    mockReauthenticate(...args),
  deleteUser: (...args: unknown[]) => mockDeleteUser(...args),
}));
jest.mock("@/features/auth/services/google-signin.service", () => ({
  requestGoogleIdToken: () => mockRequestGoogleIdToken(),
}));

import { FirebaseAccountDeletionAuth } from "../firebase-account-deletion-auth";

const USER = {
  uid: "user-1",
  email: "user@example.com",
  providerData: [{ providerId: "password" }, { providerId: "google.com" }],
};

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.currentUser = USER;
  mockEmailCredential.mockReturnValue({ provider: "password" });
  mockGoogleCredential.mockReturnValue({ provider: "google" });
  mockReauthenticate.mockResolvedValue(undefined);
  mockDeleteUser.mockResolvedValue(undefined);
  mockRequestGoogleIdToken.mockResolvedValue("google-id-token");
});

describe("FirebaseAccountDeletionAuth.getIdentity", () => {
  it("maps the current Firebase user", () => {
    expect(new FirebaseAccountDeletionAuth().getIdentity()).toEqual({
      uid: "user-1",
      email: "user@example.com",
      providerIds: ["password", "google.com"],
    });
  });

  it("returns null without a user", () => {
    mockAuth.currentUser = null;

    expect(new FirebaseAccountDeletionAuth().getIdentity()).toBeNull();
  });

  it("maps a missing email to null", () => {
    mockAuth.currentUser = { ...USER, email: null };

    expect(new FirebaseAccountDeletionAuth().getIdentity()?.email).toBeNull();
  });
});

describe("FirebaseAccountDeletionAuth.reauthenticateWithPassword", () => {
  it("builds the email credential and reauthenticates", async () => {
    await new FirebaseAccountDeletionAuth().reauthenticateWithPassword("secret");

    expect(mockEmailCredential).toHaveBeenCalledWith(
      "user@example.com",
      "secret",
    );
    expect(mockReauthenticate).toHaveBeenCalledWith(USER, {
      provider: "password",
    });
  });

  it("throws SIGN_IN_REQUIRED without a user", async () => {
    mockAuth.currentUser = null;

    await expect(
      new FirebaseAccountDeletionAuth().reauthenticateWithPassword("secret"),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
  });

  it("throws invalid-credential for a user without email", async () => {
    mockAuth.currentUser = { ...USER, email: null };

    await expect(
      new FirebaseAccountDeletionAuth().reauthenticateWithPassword("secret"),
    ).rejects.toMatchObject({ code: "auth/invalid-credential" });
  });
});

describe("FirebaseAccountDeletionAuth.reauthenticateWithGoogle", () => {
  it("requests an ID token and reauthenticates with it", async () => {
    await new FirebaseAccountDeletionAuth().reauthenticateWithGoogle();

    expect(mockRequestGoogleIdToken).toHaveBeenCalledTimes(1);
    expect(mockGoogleCredential).toHaveBeenCalledWith("google-id-token");
    expect(mockReauthenticate).toHaveBeenCalledWith(USER, {
      provider: "google",
    });
  });

  it("propagates the missing user guard", async () => {
    mockAuth.currentUser = null;

    await expect(
      new FirebaseAccountDeletionAuth().reauthenticateWithGoogle(),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
    expect(mockRequestGoogleIdToken).not.toHaveBeenCalled();
  });
});

describe("FirebaseAccountDeletionAuth.deleteCurrentUser", () => {
  it("deletes the current user", async () => {
    await new FirebaseAccountDeletionAuth().deleteCurrentUser();

    expect(mockDeleteUser).toHaveBeenCalledWith(USER);
  });

  it("throws SIGN_IN_REQUIRED without a user", async () => {
    mockAuth.currentUser = null;

    await expect(
      new FirebaseAccountDeletionAuth().deleteCurrentUser(),
    ).rejects.toMatchObject({ code: "SIGN_IN_REQUIRED" });
  });
});
