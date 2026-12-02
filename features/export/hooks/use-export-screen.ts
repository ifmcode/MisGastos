import { useCallback } from "react";

import type { ExportBusyState } from "./use-export-actions";
import { useExportActions } from "./use-export-actions";
import { useExportData } from "./use-export-data";
import {
  useExportSelection,
  type ExportSelection,
} from "./use-export-selection";

export type { ExportScopeKind } from "./use-export-selection";

export interface UseExportScreenResult extends ExportSelection {
  loading: boolean;
  loadError: string | null;
  ready: boolean;
  busy: ExportBusyState;
  canExport: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  exportXlsx: () => void;
  exportPdf: () => void;
  reload: () => void;
}

/**
 * Composes the loaded snapshot, the scope/range choice and the file actions.
 * The screen only renders the result.
 */
export function useExportScreen(): UseExportScreenResult {
  const data = useExportData();
  const selection = useExportSelection(data.wallets);
  const actions = useExportActions({
    snapshot: data.snapshot,
    scope: selection.scope,
    range: selection.range,
  });

  const canExport =
    data.snapshot !== null &&
    !data.loading &&
    (selection.scopeKind === "all" || selection.selectedWallet !== null);

  const { exportXlsx: runXlsx, exportPdf: runPdf } = actions;

  const exportXlsx = useCallback(() => {
    void runXlsx();
  }, [runXlsx]);

  const exportPdf = useCallback(() => {
    void runPdf();
  }, [runPdf]);

  return {
    ...selection,
    loading: data.loading,
    loadError: data.error,
    ready: data.snapshot !== null && !data.loading,
    busy: actions.busy,
    canExport,
    errorMessage: actions.errorMessage,
    successMessage: actions.successMessage,
    exportXlsx,
    exportPdf,
    reload: data.reload,
  };
}
