import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";

export interface PushPermissionPromptProps {
  visible: boolean;
  onConfirm: () => void;
  /** Closing the dialog counts as the one dismissal of the install. */
  onCancel: () => void;
}

/**
 * Explained, dismissible-once permission prompt. It never opens on its own: the
 * host decides when a signed-in user on a supported device should see it.
 */
export function PushPermissionPrompt({
  visible,
  onConfirm,
  onCancel,
}: PushPermissionPromptProps) {
  const { t } = useTranslation("notifications");

  return (
    <ConfirmDialog
      visible={visible}
      tone="primary"
      title={t("push.prompt.title")}
      message={t("push.prompt.message")}
      confirmLabel={t("push.prompt.confirm")}
      cancelLabel={t("push.prompt.cancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
