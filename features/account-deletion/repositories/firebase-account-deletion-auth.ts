import {
  EmailAuthProvider,
  GoogleAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
} from "firebase/auth";
import type { User } from "firebase/auth";

import { requestGoogleIdToken } from "@/features/auth/services/google-signin.service";
import { auth } from "@/lib/firebase";

import type { IAccountDeletionAuthPort } from "./account-deletion-auth.port";
import type { AccountDeletionIdentity } from "../types/account-deletion.types";

const SIGN_IN_REQUIRED_CODE = "SIGN_IN_REQUIRED";
const INVALID_CREDENTIAL_CODE = "auth/invalid-credential";

function createAuthError(code: string, message: string): Error {
  return Object.assign(new Error(message), { code });
}

function requireCurrentUser(): User {
  const user = auth.currentUser;

  if (!user) {
    throw createAuthError(
      SIGN_IN_REQUIRED_CODE,
      "There is no signed-in user to delete.",
    );
  }

  return user;
}

/**
 * Firebase implementation of the purge auth boundary. It only wraps the SDK
 * calls and the `SIGN_IN_REQUIRED` guard; the error-to-code mapping lives in the
 * service so the UI never sees provider text.
 */
export class FirebaseAccountDeletionAuth implements IAccountDeletionAuthPort {
  getIdentity(): AccountDeletionIdentity | null {
    const user = auth.currentUser;
    if (!user) return null;

    return {
      uid: user.uid,
      email: user.email ?? null,
      providerIds: user.providerData.map((provider) => provider.providerId),
    };
  }

  async reauthenticateWithPassword(password: string): Promise<void> {
    const user = requireCurrentUser();
    const email = user.email ?? "";

    if (email.trim().length === 0) {
      throw createAuthError(INVALID_CREDENTIAL_CODE, "The user has no email.");
    }

    const credential = EmailAuthProvider.credential(email, password);
    await reauthenticateWithCredential(user, credential);
  }

  async reauthenticateWithGoogle(): Promise<void> {
    const user = requireCurrentUser();
    const idToken = await requestGoogleIdToken();
    const credential = GoogleAuthProvider.credential(idToken);

    await reauthenticateWithCredential(user, credential);
  }

  async deleteCurrentUser(): Promise<void> {
    await deleteUser(requireCurrentUser());
  }
}
