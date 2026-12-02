import type { Dispatch } from "react";

import { getLoginEmailError, validateLoginForm } from "../schemas/login.schema";
import type { AuthService } from "../services/auth.service";
import { getAuthErrorCode } from "../services/auth.errors";
import type { Email } from "../types/auth.types";
import type { LoginFormAction, LoginFormState } from "./login-form-reducer";
import type { LoginRequestRunner } from "./use-login-request";

type SubmittableState = Pick<
  LoginFormState,
  "name" | "email" | "password" | "isRegister" | "acceptedTerms"
>;

export interface SubmitLoginFormInput {
  state: SubmittableState;
  authService: AuthService;
  dispatch: Dispatch<LoginFormAction>;
  request: LoginRequestRunner;
  translateError: (code: string) => string;
  termsRequiredMessage: string;
}

/** Validates the email/password form, enforces the registration consent and signs in. */
export async function submitLoginForm({
  state,
  authService,
  dispatch,
  request,
  translateError,
  termsRequiredMessage,
}: SubmitLoginFormInput): Promise<void> {
  if (request.isRequestInFlight()) return;

  const errors = validateLoginForm({
    name: state.name,
    email: state.email,
    password: state.password,
    isRegister: state.isRegister,
  });

  if (Object.keys(errors).length > 0) {
    dispatch({ type: "validation-failed", errors });
    return;
  }

  if (state.isRegister && !state.acceptedTerms) {
    dispatch({ type: "terms-required", message: termsRequiredMessage });
    return;
  }

  const email = state.email.trim() as Email;
  const fallback = state.isRegister ? "createFailed" : "signInFailed";

  await request.runRequest(
    () =>
      state.isRegister
        ? authService.register(state.name.trim(), email, state.password)
        : authService.signInWithEmail(email, state.password),
    () => dispatch({ type: "request-finished" }),
    (error) =>
      dispatch({
        type: "email-failed",
        message: translateError(getAuthErrorCode(error, fallback)),
      }),
  );
}

export interface GoogleLoginFormInput {
  authService: AuthService;
  dispatch: Dispatch<LoginFormAction>;
  request: LoginRequestRunner;
  translateError: (code: string) => string;
}

export async function googleLoginForm({
  authService,
  dispatch,
  request,
  translateError,
}: GoogleLoginFormInput): Promise<void> {
  await request.runRequest(
    () => authService.signInWithGoogle(),
    () => dispatch({ type: "request-finished" }),
    (error) =>
      dispatch({
        type: "google-failed",
        message: translateError(getAuthErrorCode(error, "googleFailed")),
      }),
  );
}

export interface ResetPasswordFormInput {
  email: string;
  authService: AuthService;
  dispatch: Dispatch<LoginFormAction>;
  request: LoginRequestRunner;
  translateError: (code: string) => string;
  resetSentMessage: string;
}

export async function resetPasswordForm({
  email,
  authService,
  dispatch,
  request,
  translateError,
  resetSentMessage,
}: ResetPasswordFormInput): Promise<void> {
  if (request.isRequestInFlight()) return;

  const emailError = getLoginEmailError(email);
  if (emailError) {
    dispatch({ type: "reset-invalid", error: emailError });
    return;
  }

  const target = email.trim() as Email;

  await request.runRequest(
    () => authService.resetPassword(target),
    () => dispatch({ type: "reset-succeeded", message: resetSentMessage }),
    (error) =>
      dispatch({
        type: "reset-failed",
        message: translateError(getAuthErrorCode(error, "resetFailed")),
      }),
  );
}
