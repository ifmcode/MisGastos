import { useCallback, useRef, useState } from "react";

import { useProfile } from "@/features/profile/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import type { AppLanguage } from "@/shared/types/language.types";
import type { ThemePreference } from "@/shared/types/theme.types";
import { useAppLanguage } from "@/shared/hooks/use-app-language";
import { useAppTheme } from "@/shared/hooks/use-app-theme";

import type {
  ImportPlan,
  ImportWriteResult,
} from "../types/import.types";
import { toImportErrorKey } from "./import-error-key";
import { useImportService } from "./use-import-service";

export type ImportWriteStatus = "idle" | "writing" | "done";

export interface UseImportWriteResult {
  status: ImportWriteStatus;
  result: ImportWriteResult | null;
  errorKey: string | null;
  write: () => Promise<void>;
  reset: () => void;
}

interface LiveSettings {
  setLanguage: (language: AppLanguage) => void;
  setThemePreference: (theme: ThemePreference) => void;
  reloadProfile: () => Promise<void>;
}

/**
 * Runs the confirmed write and then mirrors the applied settings in the live
 * providers, so language, theme and preferred currency update without a reload.
 */
export function useImportWrite(plan: ImportPlan | null): UseImportWriteResult {
  const service = useImportService();
  const { user } = useAuth();
  const { setLanguage } = useAppLanguage();
  const { setThemePreference } = useAppTheme();
  const { reload } = useProfile();

  const [status, setStatus] = useState<ImportWriteStatus>("idle");
  const [result, setResult] = useState<ImportWriteResult | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const writingRef = useRef(false);
  const ownerId = user?.uid ?? "";

  const write = useCallback(async () => {
    if (!plan || writingRef.current) return;

    writingRef.current = true;
    setStatus("writing");
    setErrorKey(null);
    setResult(null);

    try {
      const next = await service.write(ownerId, plan);
      setResult(next);
      await applyLiveSettings(plan, next, {
        setLanguage,
        setThemePreference,
        reloadProfile: reload,
      });
      setStatus("done");
    } catch (error: unknown) {
      setErrorKey(toImportErrorKey(error));
      setStatus("idle");
    } finally {
      writingRef.current = false;
    }
  }, [ownerId, plan, reload, service, setLanguage, setThemePreference]);

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setErrorKey(null);
  }, []);

  return { status, result, errorKey, write, reset };
}

async function applyLiveSettings(
  plan: ImportPlan,
  result: ImportWriteResult,
  live: LiveSettings,
): Promise<void> {
  if (!plan.choices.applySettings || !plan.settings) return;

  const { preferredCurrency, language, theme } = plan.settings;
  const failed = new Set(
    result.errors
      .filter((error) => error.kind === "settings")
      .map((error) => error.key),
  );

  if (language && !failed.has("language")) live.setLanguage(language);
  if (theme && !failed.has("theme")) live.setThemePreference(theme);
  if (preferredCurrency && !failed.has("preferredCurrency")) {
    await live.reloadProfile();
  }
}
