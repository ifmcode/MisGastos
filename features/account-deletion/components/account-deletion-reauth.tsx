import { Pressable, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";

import type { ReauthMethod } from "../hooks/use-account-deletion-reauth";
import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";

export interface AccountDeletionReauthProps {
  methods: ReauthMethod[];
  method: ReauthMethod | null;
  password: string;
  deleting: boolean;
  onSelectMethod: (method: ReauthMethod) => void;
  onChangePassword: (value: string) => void;
}

/**
 * Recent reauthentication block. It explains why the app asks again and only
 * renders the provider the account actually has.
 */
export function AccountDeletionReauth({
  methods,
  method,
  password,
  deleting,
  onSelectMethod,
  onChangePassword,
}: AccountDeletionReauthProps) {
  const theme = useFormTheme();
  const { t, tr } = useScopedTranslation("account");

  if (methods.length === 0) {
    return (
      <View
        style={[
          styles.card,
          { borderColor: theme.border, backgroundColor: theme.surface },
        ]}
      >
        <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
          {t("reauth.title")}
        </ThemedText>
        <ThemedText style={[styles.cardBody, { color: theme.dangerText }]}>
          {t("reauth.unavailable")}
        </ThemedText>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { borderColor: theme.border, backgroundColor: theme.surface },
      ]}
    >
      <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
        {t("reauth.title")}
      </ThemedText>
      <ThemedText style={[styles.cardBody, { color: theme.muted }]}>
        {t("reauth.body")}
      </ThemedText>

      {methods.length > 1 ? (
        <View
          style={styles.reauthOptions}
          accessibilityRole="radiogroup"
          accessibilityLabel={t("reauth.methodAccessibility")}
        >
          {methods.map((option) => {
            const selected = option === method;
            const label = tr(`reauth.methods.${option}`);

            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: deleting }}
                accessibilityLabel={label}
                disabled={deleting}
                onPress={() => onSelectMethod(option)}
                style={({ pressed }) => [
                  styles.reauthOption,
                  {
                    borderColor: selected ? theme.primary : theme.border,
                    backgroundColor: selected
                      ? theme.primarySoft
                      : theme.surface,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText
                  style={[
                    styles.reauthOptionText,
                    { color: selected ? theme.primary : theme.text },
                  ]}
                >
                  {label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {method === "password" ? (
        <View style={styles.section}>
          <ThemedText style={[styles.blockerMeta, { color: theme.muted }]}>
            {t("reauth.passwordLabel")}
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            value={password}
            onChangeText={onChangePassword}
            placeholder={t("reauth.passwordPlaceholder")}
            placeholderTextColor={theme.muted}
            accessibilityLabel={t("reauth.passwordAccessibility")}
            accessibilityHint={t("reauth.passwordHint")}
            secureTextEntry
            editable={!deleting}
            autoCapitalize="none"
            autoComplete="current-password"
          />
        </View>
      ) : null}

      {method === "google" ? (
        <ThemedText style={[styles.blockerMeta, { color: theme.muted }]}>
          {t("reauth.googleHint")}
        </ThemedText>
      ) : null}
    </View>
  );
}
