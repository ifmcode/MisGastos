import { Email } from "../types/auth.types";
import { IAuthRepository } from "../repositories/auth.repository";
import { User } from "firebase/auth";
import {
  markPendingVerificationEmail,
  resetPendingVerificationEmail,
} from "../utils/verification-email-store";

/**
 * Local session side effects of the sign-out. `revoke` must run before the
 * Firebase session disappears, `restore` lifts the block when the sign-out
 * failed and `purge` only runs after it did. `revokePush` is a best-effort
 * extra that revokes the device push token while `request.auth` still exists;
 * its failure never blocks the logout.
 */
export type AuthLocalSession = {
  revoke: (ownerId: string) => void;
  restore: (ownerId: string) => void;
  purge: (ownerId: string) => Promise<void>;
  revokePush?: (ownerId: string) => Promise<void>;
};

/**
 * A Firestore write that never reaches the backend (offline) can keep its
 * promise pending. The push revoke is best-effort, so the sign-out waits only
 * this long before continuing; the write may still land if the connection
 * returns while the session is alive.
 */
const PUSH_REVOKE_TIMEOUT_MS = 3000;

export class AuthService {
  constructor(
    private authRepository: IAuthRepository,
    private localSession: AuthLocalSession = {
      revoke: () => undefined,
      restore: () => undefined,
      purge: async () => undefined,
    },
  ) {}

  async signInWithGoogle(): Promise<User | null> {
    return this.authRepository.signInWithGoogle();
  }

  async signInWithEmail(email: Email, password: string): Promise<User | null> {
    return this.authRepository.signInWithEmail(email, password);
  }

  async register(name: string, email: Email, password: string): Promise<User | null> {
    const user = await this.authRepository.registerWithEmail(
      name,
      email,
      password,
    );

    // The verification screen sends the first email so any rate-limit or
    // network failure is reported inline where the user can retry it.
    if (user) {
      markPendingVerificationEmail(user.uid);
    }

    return user;
  }

  async updateDisplayName(name: string): Promise<void> {
    return this.authRepository.updateDisplayName(name);
  }

  async resetPassword(email: Email): Promise<void> {
    return this.authRepository.sendPasswordReset(email);
  }

  /**
   * Clears the verification hint, blocks the owner's local writes while the
   * session still exists, signs out and only then purges the account's local
   * data. A failed sign-out keeps the session and lifts the block again, so the
   * account is not left unable to mirror or queue writes until the next login;
   * in that case nothing is purged and the error propagates.
   */
  async logout(): Promise<void> {
    resetPendingVerificationEmail();

    const ownerId = this.authRepository.getCurrentUserId();
    if (ownerId) {
      this.localSession.revoke(ownerId);
      await this.revokePushBestEffort(ownerId);
    }

    try {
      await this.authRepository.signOut();
    } catch (error) {
      if (ownerId) this.localSession.restore(ownerId);
      throw error;
    }

    if (ownerId) await this.localSession.purge(ownerId);
  }

  /**
   * Revokes the device push token while the session still exists (the rules
   * require `request.auth`), but never lets that call decide the sign-out: an
   * offline device or a denied write must neither block the logout nor trigger
   * `restore`, which would lift the local-write block of an ending session.
   */
  private async revokePushBestEffort(ownerId: string): Promise<void> {
    const revokePush = this.localSession.revokePush;
    if (!revokePush) return;

    await new Promise<void>((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, PUSH_REVOKE_TIMEOUT_MS);

      void Promise.resolve()
        .then(() => revokePush(ownerId))
        .catch(() => undefined)
        .finally(finish);
    });
  }
}
