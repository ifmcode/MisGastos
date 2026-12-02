import { useReducer } from "react";

import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import {
  googleLoginForm,
  resetPasswordForm,
  submitLoginForm,
} from "./login-form.actions";
import {
  INITIAL_LOGIN_FORM_STATE,
  loginFormReducer,
} from "./login-form-reducer";
import type { LoginForm } from "./login-form.types";
import { useAuthService } from "./use-auth-service";
import { useLoginRequest } from "./use-login-request";

/** Owns the login/register fields, inline feedback and the auth flows. */
export function useLoginForm(): LoginForm {
  const authService = useAuthService();
  const { t, tr } = useScopedTranslation("auth");
  const [state, dispatch] = useReducer(
    loginFormReducer,
    INITIAL_LOGIN_FORM_STATE,
  );
  const request = useLoginRequest(dispatch);
  const translateError = (code: string) => tr(`errors.${code}`);

  function submit() {
    return submitLoginForm({
      state,
      authService,
      dispatch,
      request,
      translateError,
      termsRequiredMessage: t("login.termsRequired"),
    });
  }

  function googleLogin() {
    return googleLoginForm({ authService, dispatch, request, translateError });
  }

  function resetPassword() {
    return resetPasswordForm({
      email: state.email,
      authService,
      dispatch,
      request,
      translateError,
      resetSentMessage: t("login.resetSent"),
    });
  }

  function setEmail(email: string) {
    dispatch({ type: "field-changed", field: "email", value: email });
  }

  function setPassword(password: string) {
    dispatch({ type: "field-changed", field: "password", value: password });
  }

  function setName(name: string) {
    dispatch({ type: "field-changed", field: "name", value: name });
  }

  function toggleTerms() {
    dispatch({ type: "terms-toggled" });
  }

  function toggleMode() {
    if (request.isRequestInFlight()) return;

    dispatch({ type: "mode-toggled" });
  }

  return {
    email: state.email,
    password: state.password,
    name: state.name,
    loading: state.loading,
    isRegister: state.isRegister,
    acceptedTerms: state.acceptedTerms,
    fieldErrors: state.fieldErrors,
    termsError: state.termsError,
    emailError: state.emailError,
    googleError: state.googleError,
    resetFeedback: state.resetFeedback,
    setEmail,
    setPassword,
    setName,
    toggleTerms,
    toggleMode,
    submit,
    googleLogin,
    resetPassword,
  };
}
