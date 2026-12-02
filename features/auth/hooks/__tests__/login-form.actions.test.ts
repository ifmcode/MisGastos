import { describe, expect, it, jest } from "@jest/globals";

import type { AuthService } from "../../services/auth.service";
import type { LoginFormAction } from "../login-form-reducer";
import {
  googleLoginForm,
  resetPasswordForm,
  submitLoginForm,
} from "../login-form.actions";
import type { LoginRequestRunner } from "../use-login-request";

function createAuthService() {
  return {
    register: jest.fn<
      (name: string, email: string, password: string) => Promise<null>
    >(async () => null),
    signInWithEmail: jest.fn<
      (email: string, password: string) => Promise<null>
    >(async () => null),
    signInWithGoogle: jest.fn<() => Promise<null>>(async () => null),
    resetPassword: jest.fn<(email: string) => Promise<void>>(
      async () => undefined,
    ),
  };
}

function createRequest(): LoginRequestRunner {
  return {
    isRequestInFlight: () => false,
    runRequest: async (action, onSuccess, onFailure) => {
      try {
        await action();
        onSuccess();
      } catch (error) {
        onFailure(error);
      }
    },
  };
}

const state = {
  name: "Ada",
  email: "ada@example.com",
  password: "secret123",
  isRegister: true,
  acceptedTerms: true,
};

describe("submitLoginForm", () => {
  it("blocks registration until the terms are accepted", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();
    const authService = createAuthService();

    await submitLoginForm({
      state: { ...state, acceptedTerms: false },
      authService: authService as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
      termsRequiredMessage: "Accept the terms",
    });

    expect(dispatch).toHaveBeenCalledWith({
      type: "terms-required",
      message: "Accept the terms",
    });
    expect(authService.register).not.toHaveBeenCalled();
  });

  it("registers when the form and consent are valid", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();
    const authService = createAuthService();

    await submitLoginForm({
      state,
      authService: authService as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
      termsRequiredMessage: "Accept the terms",
    });

    expect(authService.register).toHaveBeenCalledWith(
      "Ada",
      "ada@example.com",
      "secret123",
    );
    expect(dispatch).toHaveBeenCalledWith({ type: "request-finished" });
  });

  it("shows field errors before the consent check", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();

    await submitLoginForm({
      state: { ...state, email: "", acceptedTerms: false },
      authService: createAuthService() as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
      termsRequiredMessage: "Accept the terms",
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "validation-failed" }),
    );
  });
});

describe("resetPasswordForm", () => {
  it("rejects an invalid email before the request", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();
    const authService = createAuthService();

    await resetPasswordForm({
      email: "",
      authService: authService as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
      resetSentMessage: "Sent",
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "reset-invalid" }),
    );
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it("sends the reset email and reports success", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();
    const authService = createAuthService();

    await resetPasswordForm({
      email: "ada@example.com",
      authService: authService as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
      resetSentMessage: "Sent",
    });

    expect(authService.resetPassword).toHaveBeenCalledWith("ada@example.com");
    expect(dispatch).toHaveBeenCalledWith({
      type: "reset-succeeded",
      message: "Sent",
    });
  });
});

describe("googleLoginForm", () => {
  it("delegates Google sign-in", async () => {
    const dispatch = jest.fn<(action: LoginFormAction) => void>();
    const authService = createAuthService();

    await googleLoginForm({
      authService: authService as unknown as AuthService,
      dispatch,
      request: createRequest(),
      translateError: (code) => code,
    });

    expect(authService.signInWithGoogle).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith({ type: "request-finished" });
  });
});
