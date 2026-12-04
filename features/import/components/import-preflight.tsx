import type { UseImportScreenResult } from "../hooks/use-import-screen";
import { ImportActions } from "./import-actions";
import { ImportEntitySection } from "./import-entity-section";
import { ImportRecordConflicts } from "./import-record-conflicts";
import { ImportSettingsSection } from "./import-settings-section";
import { ImportSummary } from "./import-summary";
import { ImportWarnings } from "./import-warnings";

export interface ImportPreflightProps {
  screen: UseImportScreenResult;
}

/**
 * Everything the user reviews before confirming: summary, settings, new
 * entities, collisions, warnings and the confirm/cancel row.
 */
export function ImportPreflight({ screen }: ImportPreflightProps) {
  const plan = screen.plan;

  if (!plan) return null;

  const busy = screen.status === "writing";

  return (
    <>
      <ImportSummary
        plan={plan}
        fileName={screen.fileName}
        reusedCount={screen.reusedCount}
        skippedCount={screen.skippedCount}
      />

      {plan.settings ? (
        <ImportSettingsSection
          settings={plan.settings}
          applySettings={screen.applySettings}
          disabled={busy}
          onChangeApply={screen.setApplySettings}
        />
      ) : null}

      <ImportEntitySection
        kind="wallet"
        mode="new"
        decisions={screen.newWallets}
        disabled={busy}
        onResolutionChange={screen.setWalletResolution}
        onNameChange={screen.setWalletName}
      />

      <ImportEntitySection
        kind="category"
        mode="new"
        decisions={screen.newCategories}
        disabled={busy}
        onResolutionChange={screen.setCategoryResolution}
        onNameChange={screen.setCategoryName}
      />

      <ImportEntitySection
        kind="wallet"
        mode="conflict"
        decisions={screen.walletConflicts}
        disabled={busy}
        onResolutionChange={screen.setWalletResolution}
        onNameChange={screen.setWalletName}
      />

      <ImportEntitySection
        kind="category"
        mode="conflict"
        decisions={screen.categoryConflicts}
        disabled={busy}
        onResolutionChange={screen.setCategoryResolution}
        onNameChange={screen.setCategoryName}
      />

      <ImportRecordConflicts
        decisions={screen.recordConflicts}
        disabled={busy}
        onResolutionChange={screen.setRecordResolution}
      />

      <ImportWarnings plan={plan} />

      <ImportActions
        status={screen.status}
        errorKey={screen.writeErrorKey}
        canImport
        onImport={screen.confirm}
        onCancel={screen.cancel}
      />
    </>
  );
}
