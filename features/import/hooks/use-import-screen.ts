import { useCallback, useMemo } from "react";

import type {
  ImportCategoryDecision,
  ImportPlan,
  ImportRecordDecision,
  ImportResolution,
  ImportWalletDecision,
  ImportWriteResult,
} from "../types/import.types";
import { selectImportPlan } from "../utils/import-plan-view";
import { useImportFile } from "./use-import-file";
import { useImportPlan } from "./use-import-plan";
import { useImportWrite } from "./use-import-write";

export type ImportScreenStatus =
  | "idle"
  | "reading"
  | "preflight"
  | "writing"
  | "done";

export interface UseImportScreenResult {
  status: ImportScreenStatus;
  fileName: string | null;
  plan: ImportPlan | null;
  applySettings: boolean;
  newWallets: ImportWalletDecision[];
  walletConflicts: ImportWalletDecision[];
  newCategories: ImportCategoryDecision[];
  categoryConflicts: ImportCategoryDecision[];
  recordConflicts: ImportRecordDecision[];
  reusedCount: number;
  skippedCount: number;
  fileErrorKey: string | null;
  writeErrorKey: string | null;
  writeResult: ImportWriteResult | null;
  setApplySettings: (apply: boolean) => void;
  setWalletResolution: (key: string, resolution: ImportResolution) => void;
  setWalletName: (key: string, name: string) => void;
  setCategoryResolution: (key: string, resolution: ImportResolution) => void;
  setCategoryName: (key: string, name: string) => void;
  setRecordResolution: (key: string, resolution: ImportResolution) => void;
  pickFile: () => void;
  cancel: () => void;
  confirm: () => void;
  retry: () => void;
  reset: () => void;
}

/**
 * State machine of the import screen. It composes the file read, the pure
 * preflight/plan and the confirmed write; the screen only renders the result.
 */
export function useImportScreen(): UseImportScreenResult {
  const file = useImportFile();
  const planState = useImportPlan(file.model, file.existing);
  const write = useImportWrite(planState.plan);

  const selection = useMemo(
    () => selectImportPlan(planState.plan),
    [planState.plan],
  );

  const status: ImportScreenStatus =
    write.status === "writing"
      ? "writing"
      : write.status === "done"
        ? "done"
        : file.reading
          ? "reading"
          : planState.plan
            ? "preflight"
            : "idle";

  const { pickFile: runPickFile, reload, reset: resetFile } = file;
  const { write: runWrite, reset: resetWrite } = write;
  const { plan } = planState;

  const pickFile = useCallback(() => {
    void runPickFile();
  }, [runPickFile]);

  const confirm = useCallback(() => {
    if (!plan) return;
    void runWrite();
  }, [plan, runWrite]);

  const reset = useCallback(() => {
    resetFile();
    resetWrite();
  }, [resetFile, resetWrite]);

  const retry = useCallback(() => {
    if (write.errorKey) {
      void runWrite();
      return;
    }
    if (file.canReload) {
      void reload();
      return;
    }
    void runPickFile();
  }, [file.canReload, reload, runPickFile, runWrite, write.errorKey]);

  return {
    status,
    fileName: file.fileName,
    plan,
    applySettings: planState.applySettings,
    newWallets: selection.newWallets,
    walletConflicts: selection.walletConflicts,
    newCategories: selection.newCategories,
    categoryConflicts: selection.categoryConflicts,
    recordConflicts: selection.recordConflicts,
    reusedCount: selection.reusedCount,
    skippedCount: selection.skippedCount,
    fileErrorKey: file.errorKey,
    writeErrorKey: write.errorKey,
    writeResult: write.result,
    setApplySettings: planState.setApplySettings,
    setWalletResolution: planState.setWalletResolution,
    setWalletName: planState.setWalletName,
    setCategoryResolution: planState.setCategoryResolution,
    setCategoryName: planState.setCategoryName,
    setRecordResolution: planState.setRecordResolution,
    pickFile,
    cancel: reset,
    confirm,
    retry,
    reset,
  };
}
