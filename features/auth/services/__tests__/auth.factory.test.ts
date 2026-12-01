import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockSession = { signOutFails: false };

jest.mock("../../repositories/firebase-auth.repository", () => ({
  FirebaseAuthRepository: jest.fn(() => ({
    kind: "auth-repository",
    getCurrentUserId: () => "owner-1",
    signOut: async () => {
      if (mockSession.signOutFails) throw new Error("offline");
    },
  })),
}));

// The push revoke is loaded on demand from the auth factory, so it is mocked
// here to keep this suite from pulling the Firestore/AsyncStorage chain.
jest.mock("@/features/notifications/services/device-tokens.factory", () => ({
  revokeDeviceTokenOnLogout: jest.fn(async () => undefined),
}));

import { revokeDeviceTokenOnLogout } from "@/features/notifications/services/device-tokens.factory";
import {
  getAuthService,
  getEmailVerificationService,
} from "../auth.factory";

const revokePush = revokeDeviceTokenOnLogout as jest.MockedFunction<
  typeof revokeDeviceTokenOnLogout
>;

beforeEach(() => {
  revokePush.mockClear();
});

afterEach(() => {
  mockSession.signOutFails = false;
});

describe("auth factories", () => {
  it("reuses one AuthService instance", () => {
    const service = getAuthService();

    expect(getAuthService()).toBe(service);
  });

  it("reuses one EmailVerificationService instance", () => {
    const service = getEmailVerificationService();

    expect(getEmailVerificationService()).toBe(service);
    expect(service).not.toBe(getAuthService());
  });

  it("wires the logout local side effects without loading Firestore", async () => {
    const service = getAuthService();

    await expect(service.logout()).resolves.toBeUndefined();

    expect(revokePush).toHaveBeenCalledWith("owner-1");
  });

  it("wires the restore side effect when the sign-out fails", async () => {
    const service = getAuthService();
    mockSession.signOutFails = true;

    await expect(service.logout()).rejects.toThrow("offline");

    expect(revokePush).toHaveBeenCalledWith("owner-1");
  });
});
