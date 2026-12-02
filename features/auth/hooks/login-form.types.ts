import type { LoginFieldErrors } from "../schemas/login.schema";
import type { AuthFeedbackMessage } from "../types/auth.types";

export interface LoginForm {
  email: string;
  password: string;
  name: string;
  loading: boolean;
  isRegister: boolean;
  acceptedTerms: boolean;
  fieldErrors: LoginFieldErrors;
  termsError: string | null;
  emailError: string | null;
  googleError: string | null;
  resetFeedback: AuthFeedbackMessage | null;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setName: (name: string) => void;
  toggleTerms: () => void;
  toggleMode: () => void;
  submit: () => Promise<void>;
  googleLogin: () => Promise<void>;
  resetPassword: () => Promise<void>;
}
