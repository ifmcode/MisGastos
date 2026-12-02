import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import type { User } from "firebase/auth";

import { auth } from "@/lib/firebase";

const googleProvider = new GoogleAuthProvider();
const MISSING_TOKEN_CODE = "auth/missing-google-id-token";

/**
 * Web Google flow: the popup resolves the OAuth credential. The account-deletion
 * reauth needs only the ID token; the service keeps the error mapping.
 */
export async function requestGoogleIdToken(): Promise<string> {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const idToken = credential?.idToken ?? null;

  if (!idToken) {
    const error = new Error("Google returned no ID token.");
    throw Object.assign(error, { code: MISSING_TOKEN_CODE });
  }

  return idToken;
}

/** Web Google sign-in: Firebase popup against the configured OAuth client. */
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);

  return result.user;
}
