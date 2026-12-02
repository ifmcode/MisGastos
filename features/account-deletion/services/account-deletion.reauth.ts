import type { IAccountDeletionAuthPort } from "../repositories/account-deletion-auth.port";
import type { AccountDeletionCredentials } from "../types/account-deletion.types";
import { AccountDeletionError } from "./account-deletion.errors";

const INVALID_PASSWORD_CODES = new Set([
  "auth/wrong-password",
  "auth/invalid-credential",
  "auth/invalid-login-credentials",
]);

const CANCELLED_CODES = new Set([
  "popup-closed-by-user",
  "auth/popup-closed-by-user",
  "cancelled-popup-request",
  "auth/cancelled-popup-request",
  "auth/cancelled",
  "operationcanceled",
  "auth/operationcanceled",
]);

const SIGN_IN_REQUIRED_CODE = "sign_in_required";

function readErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null) return null;

  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? code.trim().toLowerCase() : null;
}

/** Cancelled reauthentication (popup closed, native flow dismissed). */
export function isReauthCancelledError(error: unknown): boolean {
  const code = readErrorCode(error);

  return code !== null && CANCELLED_CODES.has(code);
}

/** Firebase asks for a fresh login before the destructive `deleteUser`. */
export function isRequiresRecentLoginError(error: unknown): boolean {
  return readErrorCode(error) === "auth/requires-recent-login";
}

/**
 * Maps any reauthentication failure to a stable code. The original error is
 * kept as `cause`; provider text never reaches the UI.
 */
export function mapAccountDeletionReauthError(
  error: unknown,
): AccountDeletionError {
  if (error instanceof AccountDeletionError) return error;

  const code = readErrorCode(error);

  if (code !== null && INVALID_PASSWORD_CODES.has(code)) {
    return new AccountDeletionError("INVALID_PASSWORD", "reauthenticate", error);
  }

  if (isReauthCancelledError(error)) {
    return new AccountDeletionError("REAUTH_CANCELLED", "reauthenticate", error);
  }

  if (isRequiresRecentLoginError(error)) {
    return new AccountDeletionError("REAUTH_REQUIRED", "reauthenticate", error);
  }

  if (code === SIGN_IN_REQUIRED_CODE) {
    return new AccountDeletionError("SIGN_IN_REQUIRED", "reauthenticate", error);
  }

  return new AccountDeletionError("REAUTH_FAILED", "reauthenticate", error);
}

/**
 * Recent reauthentication with the method the user chose. A blank password is
 * rejected before touching Firebase; every other failure is mapped.
 */
export async function reauthenticateForDeletion(
  auth: IAccountDeletionAuthPort,
  credentials: AccountDeletionCredentials,
): Promise<void> {
  try {
    if (credentials.method === "password") {
      const password =
        typeof credentials.password === "string" ? credentials.password : "";

      if (password.trim().length === 0) {
        throw new AccountDeletionError("INVALID_PASSWORD");
      }

      await auth.reauthenticateWithPassword(password);
      return;
    }

    await auth.reauthenticateWithGoogle();
  } catch (error) {
    throw mapAccountDeletionReauthError(error);
  }
}
