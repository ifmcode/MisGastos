import { Ionicons } from "@expo/vector-icons";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, TextInput, View } from "react-native";

import { useFormTheme } from "@/shared/hooks/use-form-theme";

import type { LoginFieldErrors, LoginValidationCode } from "../schemas/login.schema";
import { loginStyles as styles } from "../styles/login.styles";
import { AuthFeedback } from "./auth-feedback";

export interface LoginFieldsProps {
  isRegister: boolean;
  name: string;
  email: string;
  password: string;
  errors?: LoginFieldErrors;
  onChangeName: (name: string) => void;
  onChangeEmail: (email: string) => void;
  onChangePassword: (password: string) => void;
}

export function LoginFields({
  isRegister,
  name,
  email,
  password,
  errors = {},
  onChangeName,
  onChangeEmail,
  onChangePassword,
}: LoginFieldsProps) {
  const theme = useFormTheme();
  const { t } = useTranslation(["auth", "validation"]);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useLayoutEffect(() => {
    setPasswordVisible(false);
  }, [isRegister]);

  function message(code: LoginValidationCode | undefined): string | undefined {
    return code ? t(`validation:auth.${code}`) : undefined;
  }

  return (
    <>
      {isRegister ? (
        <View style={styles.fieldGroup}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: errors.name ? theme.danger : theme.border,
                color: theme.text,
              },
            ]}
            placeholder={t("login.namePlaceholder")}
            placeholderTextColor={theme.muted}
            autoCapitalize="words"
            accessibilityLabel={t("login.nameLabel")}
            value={name}
            onChangeText={onChangeName}
          />
          <AuthFeedback message={message(errors.name)} />
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.surface,
              borderColor: errors.email ? theme.danger : theme.border,
              color: theme.text,
            },
          ]}
          placeholder={t("login.emailPlaceholder")}
          placeholderTextColor={theme.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          accessibilityLabel={t("login.emailLabel")}
          value={email}
          onChangeText={onChangeEmail}
        />
        <AuthFeedback message={message(errors.email)} />
      </View>

      <View style={styles.fieldGroup}>
        <View style={styles.passwordField}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              {
                backgroundColor: theme.surface,
                borderColor: errors.password ? theme.danger : theme.border,
                color: theme.text,
              },
            ]}
            placeholder={t("login.passwordPlaceholder")}
            placeholderTextColor={theme.muted}
            secureTextEntry={!passwordVisible}
            accessibilityLabel={t("login.passwordLabel")}
            value={password}
            onChangeText={onChangePassword}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              passwordVisible ? "login.hidePassword" : "login.showPassword",
            )}
            accessibilityState={{ selected: passwordVisible }}
            hitSlop={8}
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={({ pressed }) => [
              styles.passwordToggle,
              pressed && styles.passwordTogglePressed,
            ]}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={passwordVisible ? theme.text : theme.muted}
              accessible={false}
            />
          </Pressable>
        </View>
        <AuthFeedback message={message(errors.password)} />
      </View>
    </>
  );
}
