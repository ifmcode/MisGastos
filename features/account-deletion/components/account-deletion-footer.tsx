import { Modal, Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { ErrorBanner } from "@/shared/components/molecules/error-banner";
import { useFormTheme } from "@/shared/hooks/use-form-theme";
import { useScopedTranslation } from "@/shared/hooks/use-scoped-translation";
import type { UseConfirmDialogResult } from "@/shared/hooks/use-confirm-dialog";

import { accountDeletionStyles as styles } from "../styles/account-deletion.styles";

export interface AccountDeletionFooterProps {
  canDelete: boolean;
  deleting: boolean;
  errorMessage: string | null;
  confirm: UseConfirmDialogResult;
  onRequestDelete: () => void;
}

/** Final danger action, its busy line, the failure banner and the dialog. */
export function AccountDeletionFooter({
  canDelete,
  deleting,
  errorMessage,
  confirm,
  onRequestDelete,
}: AccountDeletionFooterProps) {
  const theme = useFormTheme();
  const { t } = useScopedTranslation("account");
  const disabled = !canDelete || deleting;

  return (
    <View style={styles.footer}>
      {deleting ? (
        <ThemedText
          accessibilityLiveRegion="polite"
          style={[styles.busy, { color: theme.muted }]}
        >
          {t("footer.busy")}
        </ThemedText>
      ) : null}

      <ErrorBanner message={errorMessage} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("footer.delete")}
        accessibilityHint={
          canDelete ? t("footer.deleteHint") : t("footer.disabledHint")
        }
        accessibilityState={{ disabled, busy: deleting }}
        disabled={disabled}
        onPress={onRequestDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          { backgroundColor: theme.danger },
          disabled && styles.deleteButtonDisabled,
          pressed && styles.deleteButtonPressed,
        ]}
      >
        <ThemedText style={[styles.deleteText, { color: theme.onPrimary }]}>
          {t("footer.delete")}
        </ThemedText>
      </Pressable>

      {!canDelete && !deleting ? (
        <ThemedText style={[styles.disabledHint, { color: theme.muted }]}>
          {t("footer.disabledHint")}
        </ThemedText>
      ) : null}

      {/* A transparent modal keeps the shared overlay above the whole screen
          instead of being confined to this section's box. */}
      <Modal
        visible={confirm.visible}
        transparent
        animationType="fade"
        onRequestClose={confirm.close}
      >
        <ConfirmDialog
          visible={confirm.visible}
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          cancelLabel={confirm.cancelLabel}
          tone="danger"
          onConfirm={confirm.confirm}
          onCancel={confirm.close}
        />
      </Modal>
    </View>
  );
}
