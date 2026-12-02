import { useRouter, type Href } from "expo-router";
import { ScrollView } from "react-native";

import { ThemedView } from "@/components/themed-view";
import { LegalHubLink } from "@/features/legal/components/legal-hub-link";

import { useLoginForm } from "../hooks/use-login-form";
import { loginStyles as styles } from "../styles/login.styles";
import { LoginActions } from "./login-actions";
import { LoginFields } from "./login-fields";
import { LoginHeader } from "./login-header";
import { LoginModeToggle } from "./login-mode-toggle";
import { LoginPasswordReset } from "./login-password-reset";
import { LoginTermsConsent } from "./login-terms-consent";

export function LoginScreen() {
  const login = useLoginForm();
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LoginHeader isRegister={login.isRegister} />

        <LoginFields
          isRegister={login.isRegister}
          name={login.name}
          email={login.email}
          password={login.password}
          errors={login.fieldErrors}
          onChangeName={login.setName}
          onChangeEmail={login.setEmail}
          onChangePassword={login.setPassword}
        />

        {login.isRegister ? (
          <LoginTermsConsent
            accepted={login.acceptedTerms}
            disabled={login.loading}
            errorMessage={login.termsError}
            onToggle={login.toggleTerms}
            onOpenLegal={() => router.push("/legal" as Href)}
          />
        ) : null}

        <LoginActions
          isRegister={login.isRegister}
          loading={login.loading}
          emailError={login.emailError}
          googleError={login.googleError}
          onSubmit={() => void login.submit()}
          onGoogleLogin={() => void login.googleLogin()}
        />

        <LoginPasswordReset
          isRegister={login.isRegister}
          loading={login.loading}
          feedback={login.resetFeedback}
          onReset={() => void login.resetPassword()}
        />

        <LoginModeToggle
          isRegister={login.isRegister}
          onToggle={login.toggleMode}
        />

        <LegalHubLink />
      </ScrollView>
    </ThemedView>
  );
}
