import { useCallback, useMemo, useState } from "react";

import type {
  ImportChoices,
  ImportExistingData,
  ImportModel,
  ImportPlan,
  ImportPreflight,
  ImportResolution,
} from "../types/import.types";
import {
  withApplySettings,
  withCategoryName,
  withCategoryResolution,
  withRecordResolution,
  withWalletName,
  withWalletResolution,
} from "../utils/import-choice-updates";
import { useImportService } from "./use-import-service";

interface ImportChoiceState {
  model: ImportModel;
  choices: ImportChoices;
}

export interface UseImportPlanResult {
  preflight: ImportPreflight | null;
  plan: ImportPlan | null;
  applySettings: boolean;
  setApplySettings: (apply: boolean) => void;
  setWalletResolution: (key: string, resolution: ImportResolution) => void;
  setWalletName: (key: string, name: string) => void;
  setCategoryResolution: (
    key: string,
    resolution: ImportResolution,
  ) => void;
  setCategoryName: (key: string, name: string) => void;
  setRecordResolution: (
    key: string,
    resolution: ImportResolution,
  ) => void;
}

/**
 * Builds the default preflight and keeps the plan in sync with every choice.
 * `service.plan` is pure and cheap, so it is recomputed from the choices.
 */
export function useImportPlan(
  model: ImportModel | null,
  existing: ImportExistingData | null,
): UseImportPlanResult {
  const service = useImportService();
  const [choiceState, setChoiceState] = useState<ImportChoiceState | null>(
    null,
  );

  const preflight = useMemo(() => {
    if (!model || !existing) return null;
    return service.preflight(model, existing);
  }, [existing, model, service]);

  const choices =
    choiceState && choiceState.model === model
      ? choiceState.choices
      : (preflight?.choices ?? null);

  const plan = useMemo(() => {
    if (!model || !existing || !choices) return null;
    return service.plan(model, existing, choices);
  }, [choices, existing, model, service]);

  const mutate = useCallback(
    (updater: (current: ImportChoices) => ImportChoices) => {
      if (!model || !preflight) return;

      setChoiceState((current) => {
        const base =
          current && current.model === model
            ? current.choices
            : preflight.choices;

        return { model, choices: updater(base) };
      });
    },
    [model, preflight],
  );

  const setApplySettings = useCallback(
    (applySettings: boolean) => {
      mutate((current) => withApplySettings(current, applySettings));
    },
    [mutate],
  );

  const setWalletResolution = useCallback(
    (key: string, resolution: ImportResolution) => {
      mutate((current) => withWalletResolution(current, key, resolution));
    },
    [mutate],
  );

  const setWalletName = useCallback(
    (key: string, name: string) => {
      mutate((current) => withWalletName(current, key, name));
    },
    [mutate],
  );

  const setCategoryResolution = useCallback(
    (key: string, resolution: ImportResolution) => {
      mutate((current) => withCategoryResolution(current, key, resolution));
    },
    [mutate],
  );

  const setCategoryName = useCallback(
    (key: string, name: string) => {
      mutate((current) => withCategoryName(current, key, name));
    },
    [mutate],
  );

  const setRecordResolution = useCallback(
    (key: string, resolution: ImportResolution) => {
      mutate((current) => withRecordResolution(current, key, resolution));
    },
    [mutate],
  );

  return {
    preflight,
    plan,
    applySettings: choices?.applySettings === true,
    setApplySettings,
    setWalletResolution,
    setWalletName,
    setCategoryResolution,
    setCategoryName,
    setRecordResolution,
  };
}
